import { useState, useEffect } from 'react';
import api from '../utils/api';
import { Server, Users, Loader2, CalendarClock, Projector, Cpu, Wrench, Plug, Sparkles, Box, Calendar, Plus, Image as ImageIcon, CheckCircle } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { motion, AnimatePresence } from 'framer-motion';
import { Input } from '../components/ui/Input';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

interface Asset { 
  id: string; 
  name: string; 
  description: string;
  category: 'CLASSROOM' | 'PROJECTOR' | 'EXTENSION_WIRE' | 'IOT_EQUIPMENT' | 'LAB_TOOL'; 
  quantity: number;
  available: number;
  image_url: string;
  specifications: any;
}

export function StudentDashboard() {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);
  const [activeCategory, setActiveCategory] = useState<'ALL' | 'CLASSROOM' | 'EQUIPMENT' | 'IOT'>('ALL');
  
  // Booking Form State
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [purpose, setPurpose] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const { isAdmin } = useAuth();
  
  // Add Asset State
  const [showAddModal, setShowAddModal] = useState(false);
  const [addingAsset, setAddingAsset] = useState(false);
  const [newAsset, setNewAsset] = useState({
    name: '',
    description: '',
    category: 'CLASSROOM',
    quantity: 1,
    image_url: ''
  });

  useEffect(() => {
    const fetchAssets = async () => {
      try {
        const res = await api.get('/api/assets');
        setAssets(res.data);
      } catch (error) {
        console.error("Failed to fetch assets", error);
      } finally {
        setLoading(false);
      }
    };
    fetchAssets();
  }, []);

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAsset) return;
    setSubmitting(true);
    try {
      await api.post('/api/requests', {
        asset_id: selectedAsset.id,
        quantity: Number(quantity),
        start_time: new Date(startTime).toISOString(),
        end_time: new Date(endTime).toISOString(),
        purpose
      });
      setSelectedAsset(null);
      setStartTime('');
      setEndTime('');
      setQuantity(1);
      setPurpose('');
      navigate('/sessions');
    } catch (error: any) {
      alert(error.response?.data?.message || error.response?.data?.error || 'Failed to submit request');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddAsset = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddingAsset(true);
    try {
      const res = await api.post('/api/assets', {
        ...newAsset,
        quantity: Number(newAsset.quantity),
        available: Number(newAsset.quantity)
      });
      setAssets(prev => [...prev, res.data]);
      setShowAddModal(false);
      setNewAsset({ name: '', description: '', category: 'CLASSROOM', quantity: 1, image_url: '' });
    } catch (error: any) {
      alert(error.response?.data?.message || error.response?.data?.error || 'Failed to add resource');
    } finally {
      setAddingAsset(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-[calc(100vh-64px)] bg-slate-50 dark:bg-[#0a0a0a]">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="animate-spin text-orange-500" size={48} />
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400 animate-pulse">Loading catalogue...</p>
        </div>
      </div>
    );
  }

  const filteredAssets = assets.filter(a => {
    if (activeCategory === 'ALL') return true;
    if (activeCategory === 'CLASSROOM') return a.category === 'CLASSROOM';
    if (activeCategory === 'EQUIPMENT') return a.category === 'PROJECTOR' || a.category === 'EXTENSION_WIRE';
    if (activeCategory === 'IOT') return a.category === 'IOT_EQUIPMENT' || a.category === 'LAB_TOOL';
    return true;
  });

  const getCategoryIcon = (category: string) => {
    switch(category) {
      case 'CLASSROOM': return <Server size={18} />;
      case 'PROJECTOR': return <Projector size={18} />;
      case 'EXTENSION_WIRE': return <Plug size={18} />;
      case 'IOT_EQUIPMENT': return <Cpu size={18} />;
      case 'LAB_TOOL': return <Wrench size={18} />;
      default: return <Box size={18} />;
    }
  };

  return (
    <div className="min-h-[calc(100vh-64px)] bg-slate-50 dark:bg-[#0a0a0a] relative overflow-hidden font-sans transition-colors duration-300">
      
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

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 relative z-10 space-y-10 sm:space-y-16">
        
        {/* Hero Section */}
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center max-w-3xl mx-auto space-y-4"
        >
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white transition-colors">
            University Resources
          </h1>
          <p className="text-base sm:text-lg text-slate-500 dark:text-slate-400 max-w-2xl mx-auto leading-relaxed px-4 transition-colors">
            Reserve smart classrooms, high-end AV equipment, robotics kits, and precision lab tools for your academic projects.
          </p>
        </motion.div>

        {/* Category Filters & Add Action */}
        <div className="flex flex-col sm:flex-row justify-between items-center w-full border-b border-slate-200 dark:border-white/10 pb-6 gap-4 transition-colors">
          <div className="flex gap-2 overflow-x-auto max-w-full no-scrollbar px-2 pb-2 sm:pb-0">
            {['ALL', 'CLASSROOM', 'EQUIPMENT', 'IOT'].map((cat) => (
              <button 
                key={cat}
                onClick={() => setActiveCategory(cat as any)}
                className={`relative px-5 py-2 rounded-xl text-sm font-medium transition-all duration-300 whitespace-nowrap border ${
                  activeCategory === cat 
                  ? 'bg-gradient-to-r from-orange-500 to-red-500 text-white border-transparent shadow-[0_0_15px_rgba(234,88,12,0.3)]' 
                  : 'bg-white dark:bg-white/5 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-white/10 hover:border-slate-300 dark:hover:border-white/20 hover:text-slate-900 dark:hover:text-white shadow-sm'
                }`}
              >
                {cat === 'ALL' ? 'All Items' : cat === 'CLASSROOM' ? 'Classrooms' : cat === 'EQUIPMENT' ? 'AV Equipment' : 'IoT & Tools'}
              </button>
            ))}
          </div>
          {isAdmin && (
            <Button onClick={() => setShowAddModal(true)} className="bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-400 hover:to-red-400 text-white shadow-lg flex items-center gap-2 rounded-xl h-10 px-5 shrink-0 whitespace-nowrap border-0 transition-transform hover:-translate-y-0.5">
               <Plus size={16} /> Add Resource
            </Button>
          )}
        </div>

        {/* Grid Layout */}
        <motion.div layout className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          <AnimatePresence>
            {filteredAssets.map((asset, idx) => (
              <motion.div
                layout
                key={asset.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.3, delay: idx * 0.05 }}
              >
                <div className="group h-full flex flex-col bg-white/90 dark:bg-[#0a0a0a]/60 backdrop-blur-xl rounded-2xl border border-slate-200 dark:border-white/10 shadow-xl hover:shadow-2xl hover:border-orange-500/30 dark:hover:border-orange-500/30 transition-all duration-500 overflow-hidden relative">
                  
                  {/* Image Container */}
                  <div className="h-48 overflow-hidden bg-slate-100 dark:bg-white/5 relative border-b border-slate-200 dark:border-white/10 transition-colors">
                    <img 
                      src={asset.image_url || '/default-asset.png'} 
                      alt={asset.name}
                      className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700 opacity-90 group-hover:opacity-100"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-white dark:from-[#0a0a0a] via-transparent to-transparent opacity-90 dark:opacity-80 transition-opacity" />
                    
                    <div className="absolute top-3 right-3 z-10 bg-white/90 dark:bg-[#0a0a0a]/80 backdrop-blur-md border border-slate-200 dark:border-white/10 text-xs px-2.5 py-1 rounded-lg font-medium text-slate-800 dark:text-white shadow-sm transition-colors">
                      {asset.available} Left
                    </div>
                    <div className="absolute top-3 left-3 z-10 flex items-center gap-1.5 bg-white/90 dark:bg-[#0a0a0a]/80 backdrop-blur-md border border-slate-200 dark:border-white/10 text-slate-800 dark:text-white text-xs px-2.5 py-1 rounded-lg font-medium shadow-sm transition-colors">
                      {getCategoryIcon(asset.category)} 
                      <span className="capitalize">{asset.category.toLowerCase().replace('_', ' ')}</span>
                    </div>
                  </div>
                  
                  <div className="p-5 flex flex-col flex-grow relative z-10">
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1 group-hover:text-orange-500 transition-colors">{asset.name}</h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-2 mb-5 leading-relaxed transition-colors">{asset.description || 'No description provided'}</p>
                    
                    {/* Specifications Chips */}
                    <div className="flex flex-wrap gap-2 mt-auto mb-6">
                      {asset.specifications && Object.entries(asset.specifications).slice(0, 3).map(([k, v]) => {
                        let displayValue = "";
                        if (typeof v === 'boolean' && v) displayValue = k.replace('_', ' ');
                        else if (typeof v === 'string' || typeof v === 'number') displayValue = `${k.replace('_', ' ')}: ${v}`;
                        
                        if (!displayValue) return null;
                        
                        return (
                          <span key={k} className="text-[11px] font-medium bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300 px-2.5 py-1 rounded-md border border-slate-200 dark:border-white/10 transition-colors">
                            {displayValue}
                          </span>
                        );
                      })}
                    </div>
                    
                    <Button 
                      onClick={() => setSelectedAsset(asset)} 
                      disabled={asset.available === 0}
                      className={`w-full font-medium h-11 transition-all duration-300 rounded-xl border-0 ${
                        asset.available > 0 
                        ? 'bg-gradient-to-r from-orange-500 to-red-500 text-white hover:shadow-[0_0_15px_rgba(234,88,12,0.4)] hover:-translate-y-0.5' 
                        : 'bg-slate-100 dark:bg-white/5 text-slate-400 dark:text-slate-500 cursor-not-allowed'
                      }`}
                    >
                      {asset.available > 0 ? 'Book Now' : 'Out of Stock'}
                    </Button>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Booking Modal (Glassmorphism) */}
      <AnimatePresence>
        {selectedAsset && (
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
              className="w-full max-w-lg my-8"
            >
              <div className="bg-white/90 dark:bg-[#0a0a0a]/80 backdrop-blur-2xl rounded-2xl shadow-[0_0_40px_rgba(0,0,0,0.2)] dark:shadow-[0_0_40px_rgba(0,0,0,0.5)] overflow-hidden border border-slate-200 dark:border-white/10 transition-colors">
                <div className="p-6 border-b border-slate-200 dark:border-white/10 flex items-center gap-4 bg-slate-50 dark:bg-white/5 transition-colors">
                   <div className="w-24 h-24 bg-white dark:bg-white/5 rounded-xl overflow-hidden border border-slate-200 dark:border-white/10 shrink-0 shadow-sm">
                       <img src={selectedAsset.image_url || '/default-asset.png'} alt="" className="w-full h-full object-cover" />
                   </div>
                   <div>
                     <div className="text-[11px] font-bold text-orange-500 mb-1 tracking-wider uppercase">Booking Request</div>
                     <h2 className="text-xl font-bold text-slate-900 dark:text-white transition-colors">{selectedAsset.name}</h2>
                   </div>
                </div>
                
                <div className="p-6">
                  <form onSubmit={handleBookingSubmit} className="space-y-5">
                    {selectedAsset.category !== 'CLASSROOM' && (
                      <div className="space-y-1.5">
                        <label className="text-sm font-medium text-slate-700 dark:text-slate-300 block">Quantity Needed</label>
                        <Input 
                          type="number" 
                          required 
                          min={1} 
                          max={selectedAsset.available}
                          value={quantity} 
                          onChange={(e) => setQuantity(Number(e.target.value))} 
                          className="h-11 bg-white dark:bg-white/5 border-slate-200 dark:border-white/10 text-slate-900 dark:text-white focus:border-orange-500 rounded-xl transition-colors"
                        />
                      </div>
                    )}
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-sm font-medium text-slate-700 dark:text-slate-300 block">Start Time</label>
                        <Input 
                          type="datetime-local" 
                          required 
                          min={new Date().toISOString().slice(0, 16)} 
                          value={startTime} 
                          onChange={(e) => setStartTime(e.target.value)} 
                          className="h-11 bg-white dark:bg-white/5 border-slate-200 dark:border-white/10 text-slate-900 dark:text-white focus:border-orange-500 rounded-xl dark:dark-date-input transition-colors"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-sm font-medium text-slate-700 dark:text-slate-300 block">End Time</label>
                        <Input 
                          type="datetime-local" 
                          required 
                          min={startTime || new Date().toISOString().slice(0, 16)} 
                          value={endTime} 
                          onChange={(e) => setEndTime(e.target.value)} 
                          className="h-11 bg-white dark:bg-white/5 border-slate-200 dark:border-white/10 text-slate-900 dark:text-white focus:border-orange-500 rounded-xl dark:dark-date-input transition-colors"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-sm font-medium text-slate-700 dark:text-slate-300 block">Purpose of Use</label>
                      <Input 
                        type="text" 
                        required 
                        placeholder="e.g. Final Year Project Testing"
                        value={purpose} 
                        onChange={(e) => setPurpose(e.target.value)} 
                        className="h-11 bg-white dark:bg-white/5 border-slate-200 dark:border-white/10 text-slate-900 dark:text-white focus:border-orange-500 rounded-xl transition-colors"
                      />
                    </div>

                    <div className="flex gap-3 pt-6 mt-2 border-t border-slate-100 dark:border-white/5 transition-colors">
                      <Button type="button" variant="outline" className="flex-1 h-11 rounded-xl text-slate-700 dark:text-slate-300 font-medium border-slate-200 dark:border-white/10 hover:bg-slate-50 dark:hover:bg-white/10 dark:hover:text-white transition-colors" onClick={() => setSelectedAsset(null)}>
                        Cancel
                      </Button>
                      <Button type="submit" className="flex-[2] h-11 rounded-xl bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-400 hover:to-red-400 text-white font-medium shadow-lg border-0 transition-transform active:scale-95" isLoading={submitting}>
                        Confirm Booking
                      </Button>
                    </div>
                  </form>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Add Resource Modal */}
      <AnimatePresence>
        {showAddModal && (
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
              className="w-full max-w-lg my-8"
            >
              <div className="bg-white/90 dark:bg-[#0a0a0a]/80 backdrop-blur-2xl rounded-2xl shadow-[0_0_40px_rgba(0,0,0,0.2)] dark:shadow-[0_0_40px_rgba(0,0,0,0.5)] overflow-hidden border border-slate-200 dark:border-white/10 transition-colors">
                <div className="p-6 border-b border-slate-200 dark:border-white/10 flex items-center gap-4 bg-gradient-to-r from-orange-500/10 to-red-500/10 dark:from-orange-500/20 dark:to-red-500/20 relative overflow-hidden transition-colors">
                  <div className="absolute top-0 right-0 p-8 opacity-10">
                    <Sparkles size={100} className="text-orange-500" />
                  </div>
                  <div className="w-12 h-12 bg-white/50 dark:bg-[#0a0a0a]/50 backdrop-blur-xl border border-orange-500/30 rounded-2xl flex items-center justify-center shadow-lg relative z-10 transition-colors">
                    <Plus size={24} className="text-orange-500" />
                  </div>
                  <div className="relative z-10">
                    <h2 className="text-xl font-bold text-slate-900 dark:text-white transition-colors">Add New Resource</h2>
                    <p className="text-sm font-medium text-slate-600 dark:text-slate-300 transition-colors">Expand your university's inventory</p>
                  </div>
                </div>
                
                <div className="p-6 sm:p-8">
                  <form onSubmit={handleAddAsset} className="space-y-5">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider transition-colors">Resource Name</label>
                      <Input 
                        required 
                        value={newAsset.name} 
                        onChange={(e) => setNewAsset({...newAsset, name: e.target.value})} 
                        placeholder="e.g. Computing Lab 4"
                        className="h-11 bg-white dark:bg-white/5 border-slate-200 dark:border-white/10 text-slate-900 dark:text-white focus:border-orange-500 rounded-xl transition-colors"
                      />
                    </div>
                    
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider transition-colors">Description</label>
                      <textarea
                        rows={3}
                        value={newAsset.description}
                        onChange={(e) => setNewAsset({...newAsset, description: e.target.value})}
                        placeholder="Provide details, specs, or guidelines..."
                        className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 px-4 py-3 text-sm text-slate-900 dark:text-white focus:border-orange-500 focus:bg-white dark:focus:bg-white/10 focus:outline-none focus:ring-1 focus:ring-orange-500 resize-none transition-colors"
                      />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider transition-colors">Category</label>
                        <select 
                          className="w-full h-11 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 px-4 text-sm font-medium text-slate-900 dark:text-white focus:border-orange-500 focus:bg-white dark:focus:bg-white/10 focus:outline-none cursor-pointer transition-colors dark:dark-select"
                          value={newAsset.category}
                          onChange={(e) => setNewAsset({...newAsset, category: e.target.value})}
                        >
                          <option value="CLASSROOM">Classroom</option>
                          <option value="PROJECTOR">Projector</option>
                          <option value="EXTENSION_WIRE">Extension Wire</option>
                          <option value="IOT_EQUIPMENT">IoT Equipment</option>
                          <option value="LAB_TOOL">Lab Tool</option>
                        </select>
                      </div>
                      
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider transition-colors">Quantity</label>
                        <Input 
                          type="number"
                          required
                          min={1}
                          value={newAsset.quantity}
                          onChange={(e) => setNewAsset({...newAsset, quantity: Number(e.target.value)})}
                          className="h-11 bg-white dark:bg-white/5 border-slate-200 dark:border-white/10 text-slate-900 dark:text-white focus:border-orange-500 rounded-xl transition-colors"
                        />
                      </div>
                    </div>
                    
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-2 transition-colors">
                        <ImageIcon size={14} /> Upload Image (Optional)
                      </label>
                      <Input 
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            const reader = new FileReader();
                            reader.onloadend = () => {
                              setNewAsset({...newAsset, image_url: reader.result as string});
                            };
                            reader.readAsDataURL(file);
                          }
                        }} 
                        className="h-11 bg-white dark:bg-white/5 border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 focus:border-orange-500 pt-2 cursor-pointer file:mr-4 file:py-1 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-orange-500 file:text-white hover:file:bg-orange-400 transition-colors"
                      />
                      {newAsset.image_url && newAsset.image_url.startsWith('data:image') && (
                        <div className="mt-3 relative w-24 h-24 rounded-xl overflow-hidden border border-slate-200 dark:border-white/20 shadow-sm transition-colors">
                           <img src={newAsset.image_url} alt="Preview" className="w-full h-full object-cover" />
                        </div>
                      )}
                    </div>

                    <div className="flex gap-3 pt-6 mt-4 border-t border-slate-100 dark:border-white/5 transition-colors">
                      <Button type="button" variant="outline" className="flex-1 h-11 rounded-xl text-slate-700 dark:text-slate-300 font-bold border-slate-200 dark:border-white/10 hover:bg-slate-50 dark:hover:bg-white/10 transition-colors" onClick={() => setShowAddModal(false)}>
                        Cancel
                      </Button>
                      <Button type="submit" className="flex-[2] h-11 rounded-xl bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-400 hover:to-red-400 text-white font-bold shadow-lg shadow-orange-500/20 border-0 transition-all active:scale-[0.98]" isLoading={addingAsset}>
                        <CheckCircle size={18} className="mr-2" /> Add Resource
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
