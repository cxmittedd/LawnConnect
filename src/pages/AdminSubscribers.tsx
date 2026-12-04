import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Navigation } from '@/components/Navigation';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { supabase } from '@/integrations/supabase/client';
import { Loader2, Search } from 'lucide-react';

const fmtDate = (d: string | null) => (d ? new Date(d).toLocaleDateString('en-JM', { dateStyle: 'medium' }) : '—');

export default function AdminSubscribers() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['admin-subscribers'],
    queryFn: async () => {
      const { data: schedules, error } = await supabase
        .from('autopay_schedules')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      const ids = [...new Set((schedules ?? []).map((s) => s.customer_id))];
      const { data: profiles } = ids.length
        ? await supabase.from('profiles').select('id, first_name, last_name, full_name, phone_number').in('id', ids)
        : { data: [] as any[] };
      const byId = new Map((profiles ?? []).map((p: any) => [p.id, p]));
      return (schedules ?? []).map((s) => ({ ...s, profile: byId.get(s.customer_id) }));
    },
  });

  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<any | null>(null);
  const isLive = (s: any) => s.active && s.ezeepay_status === 'active';
  const active = data?.filter(isLive).length ?? 0;
  const nameOf = (p: any) => (p ? p.full_name || [p.first_name, p.last_name].filter(Boolean).join(' ') : '');
  const q = search.trim().toLowerCase();
  const rows = (data ?? []).filter((s: any) =>
    !q || [nameOf(s.profile), s.profile?.phone_number, s.location, s.parish, s.title, s.lawn_size]
      .some((v) => v && String(v).toLowerCase().includes(q)));

  const jobs = useQuery({
    queryKey: ['admin-subscriber-jobs', selected?.customer_id],
    enabled: !!selected,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('job_requests')
        .select('id, title, location, status, payment_status, preferred_date, completed_at, created_at, final_price, base_price')
        .eq('customer_id', selected.customer_id)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <main className="container mx-auto px-4 py-8 space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Autopay Subscribers</h1>
          <p className="text-muted-foreground">
            {data ? `${active} active of ${data.length} total` : 'Customers on recurring autopay'}
          </p>
        </div>
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input className="pl-9 h-11 rounded-xl" placeholder="Search name, phone, address..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <Card className="rounded-2xl shadow-soft">
          <CardContent className="p-0 overflow-x-auto">
            {isLoading ? (
              <div className="flex justify-center p-10"><Loader2 className="h-6 w-6 animate-spin" /></div>
            ) : error ? (
              <p className="p-6 text-destructive">Could not load subscribers.</p>
            ) : !rows.length ? (
              <p className="p-6 text-muted-foreground">{data?.length ? 'No subscribers match your search.' : 'No autopay subscribers yet.'}</p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Customer</TableHead>
                    <TableHead>Phone</TableHead>
                    <TableHead>Address</TableHead>
                    <TableHead>Service</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Next charge</TableHead>
                    <TableHead>Last charge</TableHead>
                    <TableHead>Started</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rows.map((s: any) => {
                    const p: any = s.profile;
                    const name = nameOf(p);
                    return (
                      <TableRow key={s.id} className="cursor-pointer hover:bg-muted/50" onClick={() => setSelected(s)}>
                        <TableCell className="font-medium">{name || 'Unknown'}</TableCell>
                        <TableCell>{p?.phone_number || '—'}</TableCell>
                        <TableCell className="min-w-[200px]">{s.location}<div className="text-xs text-muted-foreground">{s.parish}</div></TableCell>
                        <TableCell className="min-w-[160px]">{s.title}<div className="text-xs text-muted-foreground">{s.lawn_size}</div></TableCell>
                        <TableCell>{s.custom_price != null ? `J$${Number(s.custom_price).toLocaleString()}` : 'Standard'}<div className="text-xs text-muted-foreground">{s.frequency}</div></TableCell>
                        <TableCell>
                          <Badge variant={isLive(s) ? 'default' : 'secondary'}>{isLive(s) ? 'Active' : s.ezeepay_status === 'pending' ? 'Card not set up' : 'Inactive'}</Badge>
                          {s.failure_count > 0 && <div className="text-xs text-destructive mt-1">{s.failure_count} failed</div>}
                        </TableCell>
                        <TableCell>{isLive(s) ? fmtDate(s.next_run_date) : '—'}</TableCell>
                        <TableCell>{fmtDate(s.last_run_date)}</TableCell>
                        <TableCell>{fmtDate(s.created_at)}</TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
        <Dialog open={!!selected} onOpenChange={(o) => !o && setSelected(null)}>
          <DialogContent className="max-w-2xl">
            <DialogHeader><DialogTitle>{nameOf(selected?.profile) || 'Customer'}</DialogTitle></DialogHeader>
            {selected && (
              <div className="space-y-5 text-sm">
                <div className="grid grid-cols-2 gap-3">
                  <div><div className="text-muted-foreground">Phone</div>{selected.profile?.phone_number || '—'}</div>
                  <div><div className="text-muted-foreground">Autopay status</div>{isLive(selected) ? 'Active' : selected.ezeepay_status === 'pending' ? 'Card not set up' : 'Inactive'}</div>
                  <div className="col-span-2"><div className="text-muted-foreground">Autopay address</div>{selected.location}, {selected.parish}</div>
                  <div><div className="text-muted-foreground">Service</div>{selected.title} · {selected.lawn_size || '—'}</div>
                  <div><div className="text-muted-foreground">Amount</div>{selected.custom_price != null ? `J$${Number(selected.custom_price).toLocaleString()}` : 'Standard'} / {selected.frequency}</div>
                  <div><div className="text-muted-foreground">Next charge</div>{isLive(selected) ? fmtDate(selected.next_run_date) : '—'}</div>
                  <div><div className="text-muted-foreground">Signed up</div>{fmtDate(selected.created_at)}</div>
                </div>
                <div>
                  <h3 className="font-semibold mb-2">Previous cuts</h3>
                  {jobs.isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : jobs.error ? (
                    <p className="text-destructive">Could not load jobs.</p>
                  ) : !jobs.data?.length ? <p className="text-muted-foreground">No jobs yet.</p> : (
                    <Table>
                      <TableHeader><TableRow>
                        <TableHead>Date</TableHead><TableHead>Service</TableHead><TableHead>Status</TableHead><TableHead>Price</TableHead>
                      </TableRow></TableHeader>
                      <TableBody>
                        {jobs.data.map((j: any) => (
                          <TableRow key={j.id}>
                            <TableCell>{fmtDate(j.completed_at || j.preferred_date || j.created_at)}</TableCell>
                            <TableCell>{j.title}<div className="text-xs text-muted-foreground">{j.location}</div></TableCell>
                            <TableCell><Badge variant={j.status === 'completed' ? 'default' : 'secondary'}>{j.status}</Badge></TableCell>
                            <TableCell>J${Number(j.final_price ?? j.base_price ?? 0).toLocaleString()}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </main>
    </div>
  );
}
