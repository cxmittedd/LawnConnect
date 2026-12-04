import { useQuery } from '@tanstack/react-query';
import { Navigation } from '@/components/Navigation';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { supabase } from '@/integrations/supabase/client';
import { Loader2 } from 'lucide-react';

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

  const active = data?.filter((s) => s.active).length ?? 0;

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
        <Card className="rounded-2xl shadow-soft">
          <CardContent className="p-0 overflow-x-auto">
            {isLoading ? (
              <div className="flex justify-center p-10"><Loader2 className="h-6 w-6 animate-spin" /></div>
            ) : error ? (
              <p className="p-6 text-destructive">Could not load subscribers.</p>
            ) : !data?.length ? (
              <p className="p-6 text-muted-foreground">No autopay subscribers yet.</p>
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
                  {data.map((s) => {
                    const p: any = s.profile;
                    const name = p ? (p.full_name || [p.first_name, p.last_name].filter(Boolean).join(' ')) : '';
                    return (
                      <TableRow key={s.id}>
                        <TableCell className="font-medium">{name || 'Unknown'}</TableCell>
                        <TableCell>{p?.phone_number || '—'}</TableCell>
                        <TableCell className="min-w-[200px]">{s.location}<div className="text-xs text-muted-foreground">{s.parish}</div></TableCell>
                        <TableCell className="min-w-[160px]">{s.title}<div className="text-xs text-muted-foreground">{s.lawn_size}</div></TableCell>
                        <TableCell>{s.custom_price != null ? `J$${Number(s.custom_price).toLocaleString()}` : 'Standard'}<div className="text-xs text-muted-foreground">{s.frequency}</div></TableCell>
                        <TableCell>
                          <Badge variant={s.active ? 'default' : 'secondary'}>{s.active ? 'Active' : 'Cancelled'}</Badge>
                          {s.failure_count > 0 && <div className="text-xs text-destructive mt-1">{s.failure_count} failed</div>}
                        </TableCell>
                        <TableCell>{s.active ? fmtDate(s.next_run_date) : '—'}</TableCell>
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
      </main>
    </div>
  );
}
