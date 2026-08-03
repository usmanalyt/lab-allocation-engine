import { useState, useEffect } from 'react';
import api from '../utils/api';
import { Loader2, CalendarDays, Clock, Box, Tag, ArrowRight, ArrowUpRight, Sparkles, CheckCircle2, PackageCheck, XCircle } from 'lucide-react';
import { format } from 'date-fns';
import { Card, CardContent } from '../components/ui/Card';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Image as ImageIcon } from 'lucide-react';

interface RequestModel { 
  id: string; 
  asset_id: string; 
  start_time: string; 
  end_time: string; 
  status: string; 
  quantity: number;
  purpose: string;
  asset: {
    name: string;
    category: string;
    image_url?: string;
  }
}

export function MySessions() {
  const [requests, setRequests] = useState<RequestModel[]>([]);
  const [loading, setLoading] = useState(true);

  // Return flow state
  const [returningRequestId, setReturningRequestId] = useState<string | null>(null);
  const [returnImage, setReturnImage] = useState('');
  const [submittingReturn, setSubmittingReturn] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await api.get('/api/requests/me');
        setRequests(res.data);
      } catch (error) {
        console.error("Failed to fetch requests", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-[calc(100vh-64px)] bg-slate-50 dark:bg-[#0a0a0a]">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="animate-spin text-orange-500" size={48} />
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400 animate-pulse">Loading your requests...</p>
        </div>
      </div>
    );
  }
  
  const handleInitiateReturn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!returningRequestId || !returnImage) return;
    
    setSubmittingReturn(true);
    try {
      await api.put(`/api/requests/${returningRequestId}/initiate-return`, {
        return_image_url: returnImage
      });
      setRequests(prev => prev.map(r => r.id === returningRequestId ? { ...r, status: 'PENDING_RETURN' } : r));
      setReturningRequestId(null);
      setReturnImage('');
    } catch (error: any) {
      alert(error.response?.data?.error || 'Failed to initiate return');
    } finally {
      setSubmittingReturn(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const config: Record<string, { bg: string, text: string, icon: any }> = {
      PENDING: { bg: 'bg-amber-500/10 border-amber-500/20', text: 'text-amber-500 dark:text-amber-400', icon: Clock },
      PENDING_RETURN: { bg: 'bg-indigo-500/10 border-indigo-500/20', text: 'text-indigo-600 dark:text-indigo-400', icon: Clock },
      APPROVED: { bg: 'bg-blue-500/10 border-blue-500/20', text: 'text-blue-600 dark:text-blue-400', icon: CheckCircle2 },
      COLLECTED: { bg: 'bg-orange-500/10 border-orange-500/20', text: 'text-orange-600 dark:text-orange-400', icon: PackageCheck },
      RETURNED: { bg: 'bg-emerald-500/10 border-emerald-500/20', text: 'text-emerald-600 dark:text-emerald-400', icon: CheckCircle2 },
      REJECTED: { bg: 'bg-rose-500/10 border-rose-500/20', text: 'text-rose-600 dark:text-rose-400', icon: XCircle },
      CANCELLED: { bg: 'bg-slate-200 dark:bg-white/5 border-slate-300 dark:border-white/10', text: 'text-slate-600 dark:text-slate-400', icon: XCircle },
    };
    const style = config[status] || config['CANCELLED'];
    const Icon = style.icon;
    
    return (
      <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold tracking-widest uppercase border ${style.bg} ${style.text} shadow-sm backdrop-blur-sm transition-colors`}>
        <Icon size={12} />
        {status === 'PENDING_RETURN' ? 'WAITING VERIFICATION' : status}
      </span>
    );
  };

  return (
    <div className="min-h-[calc(100vh-64px)] bg-slate-50 dark:bg-[#0a0a0a] relative overflow-hidden font-sans pb-12 transition-colors duration-300">
      
      {/* Universal Premium Background */}
      <div className="fixed inset-0 z-0 transition-opacity duration-300">
        <img 
          src="/login-bg.png" 
          alt="Premium Background" 
          className="absolute inset-0 w-full h-full object-cover opacity-20 dark:opacity-60 mix-blend-multiply dark:mix-blend-normal" 
        />
        <div className="absolute inset-0 bg-gradient-to-b from-slate-50/70 to-slate-50 dark:from-[#0a0a0a]/70 dark:to-[#0a0a0a]" />
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(ellipse_at_top_left,_var(--tw-gradient-stops))] from-orange-500/10 via-transparent to-transparent pointer-events-none" />
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12 relative z-10 space-y-8">
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center sm:text-left"
        >
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white transition-colors">
            My Resource Requests
          </h1>
          <p className="text-sm sm:text-base text-slate-500 dark:text-slate-400 mt-2 font-medium max-w-xl transition-colors">Track the real-time status of your university equipment and classroom allocations.</p>
        </motion.div>

        {requests.length === 0 ? (
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
            <Card className="border border-slate-200 dark:border-white/10 bg-white/90 dark:bg-[#0a0a0a]/60 backdrop-blur-xl shadow-xl transition-colors">
              <CardContent className="flex flex-col items-center justify-center py-20 text-center">
                <div className="bg-slate-100 dark:bg-white/5 p-5 rounded-full mb-5 text-slate-400 shadow-sm border border-slate-200 dark:border-white/10 transition-colors">
                  <CalendarDays size={40} />
                </div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white transition-colors">No Active Requests</h3>
                <p className="text-slate-500 dark:text-slate-400 mt-2 max-w-sm transition-colors">You haven't requested any resources yet. Head to the dashboard to make a request.</p>
              </CardContent>
            </Card>
          </motion.div>
        ) : (
          <div className="space-y-5 relative">
            {/* Timeline Line */}
            <div className="absolute left-[39px] top-4 bottom-4 w-0.5 bg-slate-200 dark:bg-white/10 hidden sm:block z-0 transition-colors" />
            
            <AnimatePresence>
              {requests.map((req, idx) => (
                <motion.div
                  key={req.id}
                  initial={{ opacity: 0, x: -20, y: 10 }}
                  animate={{ opacity: 1, x: 0, y: 0 }}
                  transition={{ duration: 0.4, delay: idx * 0.1 }}
                  className="relative z-10 flex gap-6 group"
                >
                  {/* Timeline Dot */}
                  <div className="hidden sm:flex flex-col items-center mt-6 z-10">
                     <div className="w-4 h-4 rounded-full bg-slate-50 dark:bg-[#0a0a0a] border-4 border-orange-500/50 shadow-[0_0_10px_rgba(234,88,12,0.5)] transition-colors" />
                  </div>

                  <Card className="flex-grow hover:shadow-2xl transition-all duration-500 overflow-hidden border border-slate-200 dark:border-white/10 bg-white/90 dark:bg-[#0a0a0a]/60 backdrop-blur-xl shadow-xl hover:border-orange-500/30 dark:hover:border-orange-500/30">
                    <div className="flex flex-col sm:flex-row h-full">
                      {/* Asset Image/Icon */}
                      <div className="sm:w-48 h-40 sm:h-auto bg-slate-100 dark:bg-white/5 relative shrink-0 overflow-hidden border-b sm:border-b-0 sm:border-r border-slate-200 dark:border-white/10 p-4 flex items-center justify-center transition-colors">
                        {req.asset?.image_url ? (
                          <img src={req.asset.image_url} alt="" className="max-w-full max-h-full object-contain transform group-hover:scale-110 transition-transform duration-700" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-slate-400 dark:text-slate-600 transition-colors">
                            <Box size={40} />
                          </div>
                        )}
                        <div className="absolute top-3 left-3 flex gap-2">
                           {getStatusBadge(req.status)}
                        </div>
                      </div>

                      {/* Content */}
                      <div className="p-6 flex-grow flex flex-col justify-center">
                        <div className="flex justify-between items-start gap-4 mb-1">
                          <div>
                            <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-1 transition-colors">{req.asset?.category?.replace('_', ' ')}</p>
                            <h3 className="text-xl font-bold text-slate-900 dark:text-white group-hover:text-orange-500 transition-colors">{req.asset?.name || 'Unknown Asset'}</h3>
                          </div>
                        </div>
                        
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
                          <div className="flex items-center gap-3 p-3 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 shadow-sm transition-colors">
                            <div className="bg-white dark:bg-[#0a0a0a] p-1.5 rounded-md text-orange-500 dark:text-orange-400 shadow-sm border border-slate-100 dark:border-white/5 transition-colors">
                              <ArrowUpRight size={14} />
                            </div>
                            <div>
                              <p className="text-[10px] uppercase font-bold text-slate-500 transition-colors">Pick-up</p>
                              <p className="text-sm font-semibold text-slate-700 dark:text-slate-300 transition-colors">{format(new Date(req.start_time), 'MMM d, h:mm a')}</p>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-3 p-3 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 shadow-sm transition-colors">
                            <div className="bg-white dark:bg-[#0a0a0a] p-1.5 rounded-md text-red-500 dark:text-red-400 shadow-sm border border-slate-100 dark:border-white/5 transition-colors">
                              <ArrowRight size={14} />
                            </div>
                            <div>
                              <p className="text-[10px] uppercase font-bold text-slate-500 transition-colors">Return</p>
                              <p className="text-sm font-semibold text-slate-700 dark:text-slate-300 transition-colors">{format(new Date(req.end_time), 'MMM d, h:mm a')}</p>
                            </div>
                          </div>
                        </div>
                        
                        <div className="mt-5 flex flex-wrap gap-4 text-xs font-medium text-slate-500 dark:text-slate-400 transition-colors">
                          <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-white/5 px-2.5 py-1 rounded-md border border-slate-200 dark:border-white/10 transition-colors">
                            <Tag size={12} className="text-slate-400 dark:text-slate-500 transition-colors" />
                            Qty: <span className="font-bold text-slate-700 dark:text-slate-300 transition-colors">{req.quantity}</span>
                          </div>
                          {req.purpose && (
                            <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-white/5 px-2.5 py-1 rounded-md border border-slate-200 dark:border-white/10 max-w-[200px] sm:max-w-md truncate transition-colors" title={req.purpose}>
                              Purpose: <span className="text-slate-700 dark:text-slate-300 font-medium truncate transition-colors">"{req.purpose}"</span>
                            </div>
                          )}
                        </div>
                        
                        {req.status === 'COLLECTED' && (
                          <div className="mt-4 pt-4 border-t border-slate-200 dark:border-white/10 transition-colors">
                            <Button 
                              onClick={() => setReturningRequestId(req.id)}
                              className="w-full sm:w-auto bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-400 hover:to-red-400 text-white font-bold rounded-xl h-10 px-6 shadow-lg shadow-orange-500/20 border-0 transition-transform active:scale-95"
                            >
                              Return Item
                            </Button>
                          </div>
                        )}
                      </div>
                    </div>
                  </Card>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Return Photo Upload Modal */}
      <AnimatePresence>
        {returningRequestId && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-900/40 dark:bg-[#0a0a0a]/80 backdrop-blur-md flex items-center justify-center p-4 z-50 overflow-y-auto"
          >
            <motion.div 
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="w-full max-w-md my-8"
            >
              <div className="bg-white/90 dark:bg-[#0a0a0a]/80 backdrop-blur-2xl rounded-3xl shadow-[0_0_40px_rgba(0,0,0,0.2)] dark:shadow-[0_0_40px_rgba(0,0,0,0.5)] overflow-hidden border border-slate-200 dark:border-white/10 transition-colors">
                <div className="p-6 border-b border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 flex items-center gap-4 transition-colors">
                  <div className="w-12 h-12 bg-white dark:bg-[#0a0a0a] border border-orange-500/30 rounded-2xl flex items-center justify-center shadow-lg shadow-orange-500/10 transition-colors">
                    <ImageIcon size={24} className="text-orange-500" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-slate-900 dark:text-white transition-colors">Verify Return</h2>
                    <p className="text-sm font-medium text-slate-500 dark:text-slate-400 transition-colors">Upload a photo of the item in good condition</p>
                  </div>
                </div>
                
                <div className="p-6 sm:p-8">
                  <form onSubmit={handleInitiateReturn} className="space-y-6">
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block transition-colors">Photo Evidence</label>
                      <Input 
                        type="file"
                        accept="image/*"
                        required
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            const reader = new FileReader();
                            reader.onloadend = () => {
                              setReturnImage(reader.result as string);
                            };
                            reader.readAsDataURL(file);
                          }
                        }} 
                        className="h-11 bg-white dark:bg-white/5 border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 focus:border-orange-500 pt-2 cursor-pointer file:mr-4 file:py-1 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-orange-500 file:text-white hover:file:bg-orange-400 transition-colors"
                      />
                      {returnImage && returnImage.startsWith('data:image') && (
                        <div className="mt-4 relative w-full aspect-video rounded-xl overflow-hidden border border-slate-200 dark:border-white/20 shadow-sm bg-slate-100 dark:bg-black/5 transition-colors">
                           <img src={returnImage} alt="Preview" className="w-full h-full object-contain" />
                        </div>
                      )}
                    </div>

                    <div className="flex gap-3 pt-4 border-t border-slate-200 dark:border-white/10 transition-colors">
                      <Button type="button" variant="outline" className="flex-1 h-12 rounded-xl text-slate-700 dark:text-slate-300 font-bold border-slate-200 dark:border-white/10 hover:bg-slate-50 dark:hover:bg-white/10 transition-colors" onClick={() => setReturningRequestId(null)}>
                        Cancel
                      </Button>
                      <Button type="submit" disabled={!returnImage} className="flex-[2] h-12 rounded-xl bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-400 hover:to-red-400 text-white font-bold shadow-lg shadow-orange-500/20 border-0 transition-all active:scale-[0.98]" isLoading={submittingReturn}>
                        Submit for Verification
                      </Button>
                    </div>
                  </form>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
