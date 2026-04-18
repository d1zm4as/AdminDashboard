import { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  CirclePlus,
  Download,
  Filter,
  MoreHorizontal,
  Search,
  ShieldCheck,
  SquareArrowOutUpRight,
  TrendingUp,
} from 'lucide-react';

import { APP_SIDEBAR, VENDOR_BREAKDOWN, VENDOR_MOVEMENTS } from '@/constants';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { SidebarTrigger } from '@/components/ui/sidebar';

type SortKey =
  | 'vendor'
  | 'owner'
  | 'region'
  | 'status'
  | 'movement'
  | 'completion'
  | 'lastUpdated';

type SortDirection = 'asc' | 'desc';

const PAGE_SIZE = 5;

const moneyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

const integerFormatter = new Intl.NumberFormat('en-US');

const regionPalette = {
  asia: 'from-sky-400 to-cyan-500',
  us: 'from-emerald-400 to-teal-500',
  eu: 'from-amber-300 to-orange-500',
};

const statusConfig: Record<
  string,
  { tone: 'success' | 'warning' | 'destructive' | 'secondary'; label: string }
> = {
  Active: { tone: 'success', label: 'Active' },
  Monitoring: { tone: 'warning', label: 'Monitoring' },
  'At Risk': { tone: 'destructive', label: 'At Risk' },
};

function getStatusTone(status: string) {
  return statusConfig[status]?.tone ?? 'secondary';
}

function sortRows(
  rows: typeof VENDOR_MOVEMENTS,
  sortKey: SortKey,
  sortDirection: SortDirection,
) {
  const direction = sortDirection === 'asc' ? 1 : -1;

  return [...rows].sort((left, right) => {
    const leftValue = left[sortKey];
    const rightValue = right[sortKey];

    if (typeof leftValue === 'number' && typeof rightValue === 'number') {
      return (leftValue - rightValue) * direction;
    }

    return String(leftValue).localeCompare(String(rightValue)) * direction;
  });
}

function RegionBarChart() {
  const totals = VENDOR_BREAKDOWN.map((entry) => ({
    month: entry.month,
    total: entry.asia + entry.us + entry.eu,
    asia: entry.asia,
    us: entry.us,
    eu: entry.eu,
  }));
  const maxTotal = Math.max(...totals.map((entry) => entry.total));
  const width = 900;
  const height = 340;
  const padding = { top: 20, right: 24, bottom: 48, left: 56 };
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;
  const gap = 10;
  const barWidth = (chartWidth - gap * (totals.length - 1)) / totals.length;

  return (
    <div className='space-y-5'>
      <div className='flex items-center justify-between gap-4'>
        <div>
          <p className='text-sm font-medium text-muted-foreground'>
            Monthly vendor mix
          </p>
          <h3 className='text-lg font-semibold'>Vendor Breakdown</h3>
        </div>
        <div className='flex items-center gap-3 text-xs font-medium text-muted-foreground'>
          <span className='inline-flex items-center gap-2'>
            <span className='size-2.5 rounded-full bg-cyan-500' />
            Asia
          </span>
          <span className='inline-flex items-center gap-2'>
            <span className='size-2.5 rounded-full bg-teal-500' />
            US
          </span>
          <span className='inline-flex items-center gap-2'>
            <span className='size-2.5 rounded-full bg-orange-500' />
            EU
          </span>
        </div>
      </div>

      <div className='overflow-hidden rounded-[28px] border border-border/60 bg-gradient-to-br from-background via-background to-primary/5 p-4'>
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className='h-[280px] w-full'
          role='img'
          aria-label='Stacked bar chart showing vendor breakdown by region'
        >
          <defs>
            <linearGradient
              id='asiaGradient'
              x1='0%'
              y1='0%'
              x2='0%'
              y2='100%'
            >
              <stop
                offset='0%'
                stopColor='rgb(56, 189, 248)'
              />
              <stop
                offset='100%'
                stopColor='rgb(34, 211, 238)'
              />
            </linearGradient>
            <linearGradient
              id='usGradient'
              x1='0%'
              y1='0%'
              x2='0%'
              y2='100%'
            >
              <stop
                offset='0%'
                stopColor='rgb(45, 212, 191)'
              />
              <stop
                offset='100%'
                stopColor='rgb(20, 184, 166)'
              />
            </linearGradient>
            <linearGradient
              id='euGradient'
              x1='0%'
              y1='0%'
              x2='0%'
              y2='100%'
            >
              <stop
                offset='0%'
                stopColor='rgb(251, 191, 36)'
              />
              <stop
                offset='100%'
                stopColor='rgb(249, 115, 22)'
              />
            </linearGradient>
          </defs>

          {[0, 25, 50, 75, 100].map((tick) => {
            const y = padding.top + chartHeight - (tick / 100) * chartHeight;
            return (
              <g key={tick}>
                <line
                  x1={padding.left}
                  x2={width - padding.right}
                  y1={y}
                  y2={y}
                  className='stroke-border/70'
                  strokeDasharray='4 8'
                />
                <text
                  x={padding.left - 12}
                  y={y + 4}
                  textAnchor='end'
                  className='fill-muted-foreground text-[11px]'
                >
                  {tick}%
                </text>
              </g>
            );
          })}

          {totals.map((entry, index) => {
            const x = padding.left + index * (barWidth + gap);
            const scale = chartHeight / maxTotal;
            const asiaHeight = entry.asia * scale;
            const usHeight = entry.us * scale;
            const euHeight = entry.eu * scale;
            const baseY = padding.top + chartHeight;
            const showCompactLabels = width < 720;
            return (
              <g key={entry.month}>
                <rect
                  x={x}
                  y={baseY - asiaHeight - usHeight - euHeight}
                  width={barWidth}
                  height={asiaHeight}
                  rx='16'
                  fill='url(#asiaGradient)'
                />
                <rect
                  x={x}
                  y={baseY - usHeight - euHeight}
                  width={barWidth}
                  height={usHeight}
                  rx='16'
                  fill='url(#usGradient)'
                />
                <rect
                  x={x}
                  y={baseY - euHeight}
                  width={barWidth}
                  height={euHeight}
                  rx='16'
                  fill='url(#euGradient)'
                />

                <text
                  x={x + barWidth / 2}
                  y={baseY + 24}
                  textAnchor='middle'
                  className='fill-foreground text-[11px] font-medium'
                >
                  {showCompactLabels ? entry.month.slice(0, 3) : entry.month}
                </text>
              </g>
            );
          })}
        </svg>

        <div className='mt-1 grid gap-3 sm:grid-cols-3'>
          {totals.map((entry) => (
            <div
              key={entry.month}
              className='rounded-2xl border border-border/60 bg-background/70 p-3'
            >
              <div className='flex items-center justify-between text-sm'>
                <span className='font-medium'>{entry.month}</span>
                <span className='text-muted-foreground'>
                  {integerFormatter.format(entry.total)} vendors
                </span>
              </div>
              <div className='mt-2 flex gap-2'>
                {Object.entries(regionPalette).map(([key, gradient]) => (
                  <div
                    key={key}
                    className='h-2 flex-1 rounded-full bg-muted'
                  >
                    <div
                      className={`h-2 rounded-full bg-gradient-to-r ${gradient}`}
                      style={{
                        width: `${Math.round(
                          ((entry[key as keyof typeof entry] as number) / entry.total) *
                            100,
                        )}%`,
                      }}
                    />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function DashboardPage() {
  const [query, setQuery] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('movement');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');
  const [page, setPage] = useState(1);

  const normalizedQuery = query.trim().toLowerCase();
  const filteredRows = VENDOR_MOVEMENTS.filter((row) => {
    if (!normalizedQuery) return true;

    return [
      row.vendor,
      row.owner,
      row.region,
      row.status,
      row.tags.join(' '),
    ]
      .join(' ')
      .toLowerCase()
      .includes(normalizedQuery);
  });

  const sortedRows = sortRows(filteredRows, sortKey, sortDirection);
  const totalPages = Math.max(1, Math.ceil(sortedRows.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageRows = sortedRows.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  );
  const totalMovement = VENDOR_MOVEMENTS.reduce(
    (sum, row) => sum + row.movement,
    0,
  );
  const activeRows = VENDOR_MOVEMENTS.filter(
    (row) => row.status === 'Active',
  ).length;
  const riskyRows = VENDOR_MOVEMENTS.filter((row) => row.status === 'At Risk').length;
  const averageCompletion = Math.round(
    VENDOR_MOVEMENTS.reduce((sum, row) => sum + row.completion, 0) /
      VENDOR_MOVEMENTS.length,
  );
  const topRegion = VENDOR_BREAKDOWN.reduce((winner, entry) => {
    const winnerTotal = winner.asia + winner.us + winner.eu;
    const entryTotal = entry.asia + entry.us + entry.eu;
    return entryTotal > winnerTotal ? entry : winner;
  }, VENDOR_BREAKDOWN[0]);

  return (
    <main className='min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(45,212,191,0.22),_transparent_34%),radial-gradient(circle_at_top_right,_rgba(14,165,233,0.18),_transparent_28%),linear-gradient(180deg,_rgba(248,250,252,0.98),_rgba(241,245,249,0.92))] p-4 sm:p-6 lg:p-8 dark:bg-[radial-gradient(circle_at_top_left,_rgba(45,212,191,0.16),_transparent_32%),radial-gradient(circle_at_top_right,_rgba(14,165,233,0.14),_transparent_26%),linear-gradient(180deg,_rgba(2,6,23,0.96),_rgba(15,23,42,0.98))]'>
      <div className='mx-auto flex w-full max-w-[1600px] flex-col gap-6'>
        <header className='flex flex-col gap-4 rounded-[32px] border border-border/60 bg-background/75 p-5 shadow-[0_24px_80px_rgba(15,23,42,0.08)] backdrop-blur xl:flex-row xl:items-center xl:justify-between'>
          <div className='flex items-start gap-4'>
            <SidebarTrigger className='mt-1' />
            <div>
              <Badge variant='outline' className='gap-2'>
                <ShieldCheck className='size-3.5' />
                Vendor governance
              </Badge>
              <h1 className='mt-3 font-heading text-3xl font-semibold tracking-tight sm:text-4xl'>
                Operational dashboard for vendor movements
              </h1>
              <p className='mt-2 max-w-2xl text-sm text-muted-foreground sm:text-base'>
                Track monthly vendor mix, review risk signals, and manage vendor
                movements with search, sorting, and pagination in one focused
                workspace.
              </p>
            </div>
          </div>

          <div className='flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center'>
            <Badge
              variant='secondary'
              className='justify-center gap-2 px-3 py-2'
            >
              <CalendarDays className='size-3.5' />
              Updated {new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
            </Badge>
            <Button variant='outline' className='gap-2'>
              <Download className='size-4' />
              Export
            </Button>
            <Button className='gap-2'>
              <CirclePlus className='size-4' />
              New vendor
            </Button>
          </div>
        </header>

        <section className='grid gap-4 md:grid-cols-2 xl:grid-cols-4'>
          <Card>
            <CardHeader className='pb-3'>
              <CardDescription>Active vendors</CardDescription>
              <CardTitle className='text-3xl'>{activeRows}</CardTitle>
            </CardHeader>
            <CardContent className='flex items-center justify-between pt-0'>
              <span className='text-sm text-muted-foreground'>
                {VENDOR_MOVEMENTS.length} monitored in total
              </span>
              <Badge variant='success'>+8% MoM</Badge>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className='pb-3'>
              <CardDescription>Total exposure</CardDescription>
              <CardTitle className='text-3xl'>
                {moneyFormatter.format(totalMovement)}
              </CardTitle>
            </CardHeader>
            <CardContent className='flex items-center justify-between pt-0'>
              <span className='text-sm text-muted-foreground'>
                Across all vendor movements
              </span>
              <Badge variant='outline'>Portfolio view</Badge>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className='pb-3'>
              <CardDescription>Average completion</CardDescription>
              <CardTitle className='text-3xl'>{averageCompletion}%</CardTitle>
            </CardHeader>
            <CardContent className='space-y-3 pt-0'>
              <Progress value={averageCompletion} />
              <span className='text-sm text-muted-foreground'>
                Progress toward review and remediation targets.
              </span>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className='pb-3'>
              <CardDescription>Risk queue</CardDescription>
              <CardTitle className='text-3xl'>{riskyRows}</CardTitle>
            </CardHeader>
            <CardContent className='flex items-center justify-between pt-0'>
              <span className='text-sm text-muted-foreground'>
                Highest concentration in {topRegion.month}
              </span>
              <Badge variant='warning'>Needs review</Badge>
            </CardContent>
          </Card>
        </section>

        <section className='grid gap-6 xl:grid-cols-[1.35fr_0.65fr]'>
          <Card className='overflow-hidden'>
            <CardContent className='p-6'>
              <RegionBarChart />
            </CardContent>
          </Card>

          <Card className='overflow-hidden'>
            <CardHeader>
              <CardDescription>Snapshot</CardDescription>
              <CardTitle>Quick actions</CardTitle>
            </CardHeader>
            <CardContent className='space-y-4'>
              <div className='rounded-2xl border border-border/60 bg-gradient-to-br from-primary/10 to-cyan-500/10 p-4'>
                <div className='flex items-center justify-between gap-4'>
                  <div>
                    <p className='text-sm font-medium'>Top region</p>
                    <p className='mt-1 text-2xl font-semibold'>
                      {topRegion.month}
                    </p>
                  </div>
                  <TrendingUp className='size-6 text-primary' />
                </div>
                <p className='mt-3 text-sm text-muted-foreground'>
                  {integerFormatter.format(
                    topRegion.asia + topRegion.us + topRegion.eu,
                  )}{' '}
                  total vendor events captured this month.
                </p>
              </div>

              <div className='space-y-3'>
                {APP_SIDEBAR.primaryNav.slice(0, 3).map((item) => (
                  <button
                    key={item.title}
                    className='flex w-full items-center justify-between rounded-2xl border border-border/60 bg-background px-4 py-3 text-left transition hover:bg-muted/60'
                    type='button'
                  >
                    <span className='flex items-center gap-3'>
                      <item.Icon className='size-4 text-muted-foreground' />
                      <span className='text-sm font-medium'>{item.title}</span>
                    </span>
                    <SquareArrowOutUpRight className='size-4 text-muted-foreground' />
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>
        </section>

        <Card className='overflow-hidden'>
          <CardHeader className='gap-4 border-b border-border/60 bg-background/90'>
            <div className='flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between'>
              <div>
                <CardDescription>Data table</CardDescription>
                <CardTitle>Vendor Movements</CardTitle>
              </div>
              <div className='flex flex-col gap-3 sm:flex-row sm:items-center'>
                <div className='relative min-w-[240px] flex-1'>
                  <Search className='pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground' />
                  <Input
                    value={query}
                    onChange={(event) => {
                      setQuery(event.target.value);
                      setPage(1);
                    }}
                    placeholder='Search vendors, owners, regions...'
                    className='h-11 pl-9'
                  />
                </div>
                <Button variant='outline' className='gap-2'>
                  <Filter className='size-4' />
                  Filters
                </Button>
              </div>
            </div>
          </CardHeader>

          <CardContent className='p-0'>
            <div className='overflow-x-auto'>
              <table className='w-full border-collapse text-left'>
                <thead className='sticky top-0 z-10 bg-background/95 backdrop-blur'>
                  <tr className='border-b border-border/60 text-xs uppercase tracking-[0.14em] text-muted-foreground'>
                    {[
                      ['vendor', 'Vendor'],
                      ['owner', 'Owner'],
                      ['region', 'Region'],
                      ['status', 'Status'],
                      ['movement', 'Movement'],
                      ['completion', 'Progress'],
                      ['lastUpdated', 'Updated'],
                    ].map(([key, label]) => {
                      const active = sortKey === key;
                      const Icon = active
                        ? sortDirection === 'asc'
                          ? ArrowUp
                          : ArrowDown
                        : ArrowUpDown;
                      return (
                        <th
                          key={key}
                          className='whitespace-nowrap px-6 py-4 font-medium'
                        >
                          <button
                            type='button'
                            onClick={() => {
                              if (sortKey === key) {
                                setSortDirection((current) =>
                                  current === 'asc' ? 'desc' : 'asc',
                                );
                              } else {
                                setSortKey(key as SortKey);
                                setSortDirection('asc');
                              }
                            }}
                            className='inline-flex items-center gap-2 transition hover:text-foreground'
                          >
                            {label}
                            <Icon className='size-3.5' />
                          </button>
                        </th>
                      );
                    })}
                    <th className='px-6 py-4 font-medium'>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {pageRows.map((row) => (
                    <tr
                      key={`${row.vendor}-${row.owner}`}
                      className='border-b border-border/40 transition hover:bg-muted/40'
                    >
                      <td className='px-6 py-5'>
                        <div className='flex items-center gap-3'>
                          <div className='flex size-10 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/15 to-cyan-500/15 text-sm font-semibold text-primary'>
                            {row.vendor
                              .split(' ')
                              .map((part) => part[0])
                              .join('')
                              .slice(0, 2)}
                          </div>
                          <div>
                            <div className='font-medium'>{row.vendor}</div>
                            <div className='text-sm text-muted-foreground'>
                              {row.tags.join(' • ')}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className='px-6 py-5 text-sm text-muted-foreground'>
                        {row.owner}
                      </td>
                      <td className='px-6 py-5 text-sm text-muted-foreground'>
                        {row.region}
                      </td>
                      <td className='px-6 py-5'>
                        <Badge variant={getStatusTone(row.status)}>
                          {row.status}
                        </Badge>
                      </td>
                      <td className='px-6 py-5 font-medium'>
                        {moneyFormatter.format(row.movement)}
                      </td>
                      <td className='px-6 py-5 min-w-[220px]'>
                        <div className='space-y-2'>
                          <div className='flex items-center justify-between text-sm'>
                            <span>{row.completion}%</span>
                            <span className='text-muted-foreground'>
                              {moneyFormatter.format(row.contractValue)}
                            </span>
                          </div>
                          <Progress value={row.completion} />
                        </div>
                      </td>
                      <td className='px-6 py-5 text-sm text-muted-foreground'>
                        {new Date(`${row.lastUpdated}T00:00:00`).toLocaleDateString(
                          'en-US',
                          {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          },
                        )}
                      </td>
                      <td className='px-6 py-5'>
                        <div className='flex items-center gap-1'>
                          <Button
                            variant='ghost'
                            size='icon-sm'
                            aria-label={`Open ${row.vendor}`}
                          >
                            <SquareArrowOutUpRight className='size-4' />
                          </Button>
                          <Button
                            variant='ghost'
                            size='icon-sm'
                            aria-label={`More actions for ${row.vendor}`}
                          >
                            <MoreHorizontal className='size-4' />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <Separator />

            <div className='flex flex-col gap-3 px-6 py-4 sm:flex-row sm:items-center sm:justify-between'>
              <p className='text-sm text-muted-foreground'>
                Showing {(safePage - 1) * PAGE_SIZE + 1}-
                {Math.min(safePage * PAGE_SIZE, sortedRows.length)} of{' '}
                {sortedRows.length} vendors
              </p>

              <div className='flex items-center gap-2'>
                <Button
                  variant='outline'
                  size='sm'
                  onClick={() => setPage((current) => Math.max(1, current - 1))}
                  disabled={safePage === 1}
                  className='gap-2'
                >
                  <ChevronLeft className='size-4' />
                  Previous
                </Button>
                <div className='rounded-full border border-border/60 bg-muted/40 px-4 py-2 text-sm font-medium'>
                  Page {safePage} of {totalPages}
                </div>
                <Button
                  variant='outline'
                  size='sm'
                  onClick={() =>
                    setPage((current) => Math.min(totalPages, current + 1))
                  }
                  disabled={safePage === totalPages}
                  className='gap-2'
                >
                  Next
                  <ChevronRight className='size-4' />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
