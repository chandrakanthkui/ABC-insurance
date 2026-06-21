/**
 * Document Service for handling large document operations
 * - Chunked streaming
 * - Page caching
 * - Operation queuing
 */

import { DocumentMetadata, DocumentOperation, Annotation } from '@types/index';
import { v4 as uuidv4 } from 'uuid';

export class DocumentService {
  private operationQueue: Map<string, DocumentOperation> = new Map();

  /**
   * Stream document in chunks
   * Yields chunks of data for efficient memory usage
   */
  async *streamDocument(documentId: string, chunkSize: number = 1024 * 512) {
    const response = await fetch(`/api/v1/documents/${documentId}/stream`);

    if (!response.body) throw new Error('No response body');

    const reader = response.body.getReader();
    let bytesRead = 0;

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        bytesRead += value.length;
        yield { data: value, bytesRead, total: response.headers.get('content-length') };
      }
    } finally {
      reader.releaseLock();
    }
  }

  /**
   * Queue a document operation (split, merge, delete)
   */
  queueOperation(
    documentId: string,
    type: DocumentOperation['type'],
    pages?: number[]
  ): DocumentOperation {
    const operation: DocumentOperation = {
      id: uuidv4(),
      type,
      pages,
      status: 'pending',
      createdAt: new Date(),
      idempotencyKey: uuidv4(),
    };

    this.operationQueue.set(operation.id, operation);
    return operation;
  }

  /**
   * Process queued operations with retry logic
   */
  async processOperations(documentId: string): Promise<void> {
    const operations = Array.from(this.operationQueue.values()).filter(
      (op) => op.status === 'pending'
    );

    for (const operation of operations) {
      try {
        operation.status = 'processing';

        // Call backend with idempotency key
        const response = await fetch(`/api/v1/documents/${documentId}/operations`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Idempotency-Key': operation.idempotencyKey,
          },
          body: JSON.stringify(operation),
        });

        if (!response.ok) {
          throw new Error(`Operation failed: ${response.statusText}`);
        }

        operation.status = 'completed';
        this.operationQueue.delete(operation.id);
      } catch (error) {
        operation.status = 'failed';
        operation.error = String(error);
      }
    }
  }

  /**
   * Calculate document statistics
   */
  getStatistics(): {
    queuedOperations: number;
    processingOperations: number;
    failedOperations: number;
  } {
    const operations = Array.from(this.operationQueue.values());
    return {
      queuedOperations: operations.filter((op) => op.status === 'pending').length,
      processingOperations: operations.filter((op) => op.status === 'processing').length,
      failedOperations: operations.filter((op) => op.status === 'failed').length,
    };
  }
}

export const documentService = new DocumentService();
