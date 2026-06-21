import React from 'react';
import { Box, Paper, Card, CardContent, Typography, Button, Select, MenuItem, FormControl, InputLabel, SelectChangeEvent } from '@mui/material';
import { Search } from 'lucide-react';
import { FixedSizeList, ListChildComponentProps } from 'react-window';
import { useGetClaims } from '@api/queries';
import { usePermission, useUser } from '@hooks/index';
import { useNavigate } from 'react-router-dom';

const ROW_HEIGHT = 64;
const DEFAULT_PAGE_SIZE = 50;
const DEFAULT_SORT: { column: string; order: 'asc' | 'desc' } = { column: 'createdAt', order: 'desc' };

export default function ClaimsGridPage() {
  const [searchTerm, setSearchTerm] = React.useState('');
  const [searchQuery, setSearchQuery] = React.useState('');
  const [page, setPage] = React.useState(0);
  const [limit] = React.useState(DEFAULT_PAGE_SIZE);
  const [sort, setSort] = React.useState<{ column: string; order: 'asc' | 'desc' }>(DEFAULT_SORT);

  React.useEffect(() => {
    const debounceTimer = window.setTimeout(() => {
      setSearchQuery(searchTerm.trim());
      setPage(0);
    }, 300);

    return () => window.clearTimeout(debounceTimer);
  }, [searchTerm]);

  const filters = React.useMemo(
    () => (searchQuery ? { search: searchQuery } : undefined),
    [searchQuery]
  );

  const { data, isLoading, isFetching, error } = useGetClaims(
    page * limit,
    limit,
    filters,
    sort
  );

  const claims = data?.data ?? [];
  const total = data?.total ?? 0;
  const pageCount = total > 0 ? Math.max(1, Math.ceil(total / limit)) : 1;
  const startIndex = total > 0 ? page * limit + 1 : 0;
  const endIndex = total > 0 ? Math.min(total, page * limit + claims.length) : 0;

  const canCreateClaims = usePermission('claims', 'write');
  const canEditClaims = usePermission('claims', 'edit');
  const user = useUser();
  const navigate = useNavigate();

  const handleSortChange = (event: SelectChangeEvent<string>) => {
    const value = event.target.value;
    if (value === 'newest') {
      setSort({ column: 'createdAt', order: 'desc' });
    } else if (value === 'oldest') {
      setSort({ column: 'createdAt', order: 'asc' });
    } else if (value === 'highPriority') {
      setSort({ column: 'priority', order: 'desc' });
    } else if (value === 'lowPriority') {
      setSort({ column: 'priority', order: 'asc' });
    }
    setPage(0);
  };

  const handlePrevPage = () => setPage((current) => Math.max(0, current - 1));
  const handleNextPage = () => setPage((current) => Math.min(pageCount - 1, current + 1));

  const Row = React.useCallback(
    ({ index, style }: ListChildComponentProps) => {
      const claim = claims[index];
      if (!claim) {
        return (
          <Box
            style={style}
            sx={{
              display: 'grid',
              gridTemplateColumns: '1.2fr 1.5fr 1fr 1fr 1fr 1fr 1.2fr',
              alignItems: 'center',
              px: 2,
              backgroundColor: index % 2 === 0 ? 'background.paper' : 'grey.100',
              borderBottom: '1px solid',
              borderColor: 'divider',
            }}
          >
            <Typography variant="body2" color="text.secondary">
              Loading...
            </Typography>
          </Box>
        );
      }

      return (
        <Box
          style={style}
          sx={{
            display: 'grid',
            gridTemplateColumns: '1.2fr 1.5fr 1fr 1fr 1fr 1fr 1.2fr',
            alignItems: 'center',
            px: 2,
            backgroundColor: index % 2 === 0 ? 'background.paper' : 'grey.100',
            borderBottom: '1px solid',
            borderColor: 'divider',
          }}
        >
          <Typography variant="body2" sx={{ fontWeight: 600 }}>
            {claim.claimNumber}
          </Typography>
          <Typography variant="body2">{claim.claimantName}</Typography>
          <Typography
            variant="body2"
            sx={{
              px: 1,
              py: 0.5,
              borderRadius: 1,
              backgroundColor:
                claim.status === 'approved'
                  ? 'success.light'
                  : claim.status === 'pending'
                  ? 'warning.light'
                  : claim.status === 'rejected'
                  ? 'error.light'
                  : claim.status === 'closed'
                  ? 'grey.200'
                  : 'info.light',
              color: 
              claim.status === 'approved'
                  ? 'success.dark'
                  : claim.status === 'pending'
                  ? 'warning.dark'
                  : claim.status === 'rejected'
                  ? 'error.main'
                   : claim.status === 'closed'
                  ? 'grey.500'
                  : 'info.dark',
              display: 'inline-flex',
              width: '80px',
              justifyContent: 'center',
            }}
          >
            {claim.status}
          </Typography>
          <Typography
            variant="body2"
            sx={{
              color:
                claim.priority === 'high'
                  ? 'error.main'
                  : claim.priority === 'medium'
                  ? 'warning.main'
                  : 'text.secondary',
              fontWeight: 600,
            }}
          >
            {claim.priority}
          </Typography>
          <Typography variant="body2">${claim.amount.toLocaleString()}</Typography>
          <Typography variant="body2">{new Date(claim.createdAt).toLocaleDateString()}</Typography>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button
              size="small"
              variant="outlined"
              onClick={() => {
                const docId = claim.documentIds && claim.documentIds.length ? claim.documentIds[0] : `doc-${claim.id}`;
                navigate(`/claims/${claim.id}/documents/${docId}`);
              }}
            >
              View
            </Button>
            <Button size="small" variant="outlined" color="secondary" disabled={!canEditClaims}>
              Edit
            </Button>
          </Box>
        </Box>
      );
    },
    [claims, navigate, canEditClaims]
  );

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 3, flexWrap: 'wrap' }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 700, color: '#111827' }}>
            Hello {user?.name || 'User'} 👋
          </Typography>
          <Typography variant="body2" sx={{ color: '#6b7280', mt: 1 }}>
            Welcome back! Here is the latest update on your claims and documents.
          </Typography>
        </Box>

        <Button variant="contained" color="primary" disabled={!canCreateClaims} sx={{ minHeight: 44, px: 4, fontWeight: 700 }}>
          New Claim
        </Button>
      </Box>

      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 2 }}>
        <Paper sx={{ p: 3, borderRadius: 3, backgroundColor: '#f8fafc', boxShadow: '0 1px 2px rgba(15,23,42,0.05)' }}>
          <Typography variant="body2" sx={{ color: '#6b7280' }}>Total Customers</Typography>
          <Typography variant="h5" sx={{ fontWeight: 700, mt: 1 }}>5,423</Typography>
          <Typography variant="caption" sx={{ color: '#10b981' }}>+16% this month</Typography>
        </Paper>
        <Paper sx={{ p: 3, borderRadius: 3, backgroundColor: '#f8fafc', boxShadow: '0 1px 2px rgba(15,23,42,0.05)' }}>
          <Typography variant="body2" sx={{ color: '#6b7280' }}>Members</Typography>
          <Typography variant="h5" sx={{ fontWeight: 700, mt: 1 }}>1,893</Typography>
          <Typography variant="caption" sx={{ color: '#ef4444' }}>-1% this month</Typography>
        </Paper>
        <Paper sx={{ p: 3, borderRadius: 3, backgroundColor: '#f8fafc', boxShadow: '0 1px 2px rgba(15,23,42,0.05)' }}>
          <Typography variant="body2" sx={{ color: '#6b7280' }}>Active Now</Typography>
          <Typography variant="h5" sx={{ fontWeight: 700, mt: 1 }}>189</Typography>
          <Typography variant="caption" sx={{ color: '#14b8a6' }}>Live tracking</Typography>
        </Paper>
      </Box>

      <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', width: '100%', maxWidth: 500, backgroundColor: '#ffffff', borderRadius: 3, border: '1px solid #e5e7eb', px: 3, py: 1.25 }}>
          <Search size={18} color="#9ca3af" />
          <input
            type="text"
            placeholder="Search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              flex: 1,
              border: 'none',
              outline: 'none',
              marginLeft: 12,
              fontSize: 14,
              backgroundColor: 'transparent',
            }}
          />
        </Box>

        <FormControl sx={{ minWidth: 180, backgroundColor: '#ffffff', borderRadius: 3, border: '1px solid #e5e7eb' }} size="small">
          <InputLabel id="sort-label">Sort by</InputLabel>
          <Select
            labelId="sort-label"
            value={sort.column === 'createdAt' ? (sort.order === 'desc' ? 'newest' : 'oldest') : sort.order === 'desc' ? 'highPriority' : 'lowPriority'}
            label="Sort by"
            onChange={handleSortChange}
            sx={{ borderRadius: 3 }}
          >
            <MenuItem value="newest">Newest</MenuItem>
            <MenuItem value="oldest">Oldest</MenuItem>
            <MenuItem value="highPriority">High Priority</MenuItem>
            <MenuItem value="lowPriority">Low Priority</MenuItem>
          </Select>
        </FormControl>
      </Box>

      <Card>
        <CardContent sx={{ p: 0 }}>
          <Box sx={{ px: 2, py: 1, display: 'grid', gridTemplateColumns: '1.2fr 1.5fr 1fr 1fr 1fr 1fr 1.2fr', gap: 0, borderBottom: '1px solid', borderColor: 'divider', backgroundColor: 'grey.100' }}>
            <Typography variant="body2" sx={{ fontWeight: 700 }}>Claim #</Typography>
            <Typography variant="body2" sx={{ fontWeight: 700 }}>Claimant</Typography>
            <Typography variant="body2" sx={{ fontWeight: 700 }}>Status</Typography>
            <Typography variant="body2" sx={{ fontWeight: 700 }}>Priority</Typography>
            <Typography variant="body2" sx={{ fontWeight: 700 }}>Amount</Typography>
            <Typography variant="body2" sx={{ fontWeight: 700 }}>Created</Typography>
            <Typography variant="body2" sx={{ fontWeight: 700 }}>Actions</Typography>
          </Box>
          <Box sx={{ height: Math.max(240, Math.min(ROW_HEIGHT * limit, 560)), overflow: 'hidden' }}>
            {isLoading ? (
              <Box sx={{ p: 4, textAlign: 'center' }}>
                <Typography variant="body2">Loading claims...</Typography>
              </Box>
            ) : error ? (
              <Box sx={{ p: 4, textAlign: 'center' }}>
                <Typography variant="body2" color="error">
                  Failed to load claims.
                </Typography>
              </Box>
            ) : (
              <FixedSizeList
                height={Math.min(ROW_HEIGHT * limit, 560)}
                width="100%"
                itemCount={claims.length}
                itemSize={ROW_HEIGHT}
                overscanCount={5}
              >
                {Row}
              </FixedSizeList>
            )}
          </Box>
        </CardContent>
      </Card>

      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap' }}>
        <Typography variant="body2" color="text.secondary">
          {isFetching ? 'Updating results...' : `Showing ${startIndex}-${endIndex} of ${total.toLocaleString()} claims`}
        </Typography>

        <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', flexWrap: 'wrap' }}>
          <Button variant="outlined" disabled={page === 0} onClick={() => setPage(0)}>
            First
          </Button>
          <Button variant="outlined" disabled={page === 0} onClick={handlePrevPage}>
            Previous
          </Button>
          <Typography variant="body2" sx={{ minWidth: 120, textAlign: 'center' }}>
            Page {page + 1} of {pageCount}
          </Typography>
          <Button variant="outlined" disabled={page === pageCount - 1} onClick={handleNextPage}>
            Next
          </Button>
          <Button variant="outlined" disabled={page === pageCount - 1} onClick={() => setPage(pageCount - 1)}>
            Last
          </Button>
        </Box>
      </Box>
    </Box>
  );
}
