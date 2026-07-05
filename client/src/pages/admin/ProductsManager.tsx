import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Plus, Edit2, Trash2, X, Upload, Search, SlidersHorizontal, Download, Package as PackageIcon } from 'lucide-react';
import { Door, Showroom } from '../../types';
import { useBrandStore } from '../../store/brandStore';

export default function ProductsManager() {
  const [allDoors, setAllDoors] = useState<Door[]>([]);
  const [showrooms, setShowrooms] = useState<Showroom[]>([]);
  const [loading, setLoading] = useState(true);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedShowroom, setSelectedShowroom] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const { token } = useBrandStore();

  const [editId, setEditId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [showroomId, setShowroomId] = useState('');
  const [material, setMaterial] = useState('');
  const [hardware, setHardware] = useState('');
  const [tags, setTags] = useState('');
  const [featured, setFeatured] = useState(false);
  const [sku, setSku] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState('');

  const categories = ['Grand Entrance', 'Minimalist Pivot', 'French Classic', 'Hardware Collection'];

  const fetchData = () => {
    setLoading(true);
    Promise.all([axios.get('/api/doors'), axios.get('/api/showrooms')])
      .then(([doorsRes, showroomsRes]) => { setAllDoors(doorsRes.data); setShowrooms(showroomsRes.data); setLoading(false); })
      .catch(console.error);
  };

  useEffect(() => { fetchData(); }, []);

  const filteredDoors = allDoors.filter(door => {
    if (selectedShowroom && door.showroomId !== selectedShowroom) return false;
    if (selectedCategory && door.category !== selectedCategory) return false;
    if (searchQuery && !door.name.toLowerCase().includes(searchQuery.toLowerCase()) && !door.sku?.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  const handleOpenDrawer = (door?: Door) => {
    if (door) {
      setEditId(door.id); setName(door.name); setDescription(door.description);
      setShowroomId(door.showroomId); setMaterial(door.material); setHardware(door.hardware);
      setTags(door.tags.join(', ')); setFeatured(door.featured);
      setSku(door.sku || ''); setPrice(door.price || ''); setCategory(door.category || '');
      setImagePreview(door.imageUrl); setImageFile(null);
    } else {
      setEditId(null); setName(''); setDescription(''); setShowroomId('');
      setMaterial(''); setHardware(''); setTags(''); setFeatured(false);
      setSku(''); setPrice(''); setCategory('');
      setImagePreview(''); setImageFile(null);
    }
    setDrawerOpen(true);
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) { setImageFile(file); setImagePreview(URL.createObjectURL(file)); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this door?')) return;
    try { await axios.delete(`/api/doors/${id}`, { headers: { Authorization: `Bearer ${token}` } }); fetchData(); }
    catch (err) { console.error(err); }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append('name', name); formData.append('description', description);
    formData.append('showroomId', showroomId); formData.append('material', material);
    formData.append('hardware', hardware); formData.append('tags', tags);
    formData.append('featured', String(featured));
    formData.append('sku', sku); formData.append('price', price); formData.append('category', category);
    if (imageFile) formData.append('image', imageFile);

    try {
      if (editId) {
        await axios.put(`/api/doors/${editId}`, formData, { headers: { 'Content-Type': 'multipart/form-data', Authorization: `Bearer ${token}` } });
      } else {
        await axios.post('/api/doors', formData, { headers: { 'Content-Type': 'multipart/form-data', Authorization: `Bearer ${token}` } });
      }
      setDrawerOpen(false); fetchData();
    } catch (err) { console.error(err); }
  };

  return (
    <div className="space-y-6 font-sans">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-primary text-sm font-bold uppercase tracking-wider">Product Inventory</h3>
          <p className="text-xs text-on-surface-variant mt-0.5">Managing {allDoors.length} bespoke architectural elements</p>
        </div>
        <button onClick={() => handleOpenDrawer()} className="flex items-center gap-2 bg-primary text-on-primary py-2 px-4 text-xs uppercase tracking-widest font-bold hover:bg-accent hover:text-primary transition-all duration-300">
          <Plus size={14} /> Add Door
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px] max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant" size={16} />
          <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search by name or SKU..." className="w-full bg-surface-container border-b-2 border-surface-container-high pl-10 pr-3 py-2 text-xs text-primary focus:outline-none focus:border-accent" />
        </div>
        <select value={selectedShowroom} onChange={(e) => setSelectedShowroom(e.target.value)} className="bg-surface-container keyline px-3 py-2 text-xs uppercase tracking-wider text-on-surface-variant focus:outline-none focus:border-accent">
          <option value="">All Showrooms</option>
          {showrooms.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
        </select>
        <select value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value)} className="bg-surface-container keyline px-3 py-2 text-xs uppercase tracking-wider text-on-surface-variant focus:outline-none focus:border-accent">
          <option value="">All Categories</option>
          {categories.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
        <button className="flex items-center gap-1.5 px-3 py-2 keyline text-xs uppercase tracking-wider text-on-surface-variant hover:text-primary hover:bg-surface-container transition-all duration-300">
          <SlidersHorizontal size={14} /> Advanced Filters
        </button>
        <button className="flex items-center gap-1.5 px-3 py-2 keyline text-xs uppercase tracking-wider text-on-surface-variant hover:text-primary hover:bg-surface-container transition-all duration-300">
          <Download size={14} /> Export
        </button>
      </div>

      {/* Product Grid */}
      {loading ? (
        <div className="flex justify-center p-12"><div className="spinner" /></div>
      ) : filteredDoors.length === 0 ? (
        <p className="text-on-surface-variant text-sm">No doors found matching your filters.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredDoors.map((door) => {
            const room = showrooms.find(s => s.id === door.showroomId);
            return (
              <div key={door.id} className="bg-surface-bright keyline group">
                <div className="aspect-[4/3] bg-surface-container overflow-hidden relative">
                  <img src={door.imageUrl} alt={door.name} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                  {room && (
                    <span className="absolute top-2 left-2 bg-primary/80 text-on-primary font-sans text-[10px] uppercase tracking-widest font-bold px-2 py-1">{room.name}</span>
                  )}
                </div>
                <div className="p-4">
                  <h3 className="font-display text-sm text-primary font-semibold">{door.name}</h3>
                  {door.sku && <p className="font-sans text-[10px] text-on-surface-variant mt-0.5 uppercase tracking-wider">SKU: {door.sku}</p>}
                  {door.price && <p className="font-sans text-sm text-primary font-bold mt-2">{door.price}</p>}
                  <div className="flex items-center gap-3 mt-3 pt-3 keyline border-b-0">
                    <button onClick={() => handleOpenDrawer(door)} className="flex items-center gap-1 text-[10px] uppercase tracking-widest text-accent font-bold hover:text-primary transition-colors"><Edit2 size={12} /> Edit</button>
                    <button onClick={() => handleDelete(door.id)} className="flex items-center gap-1 text-[10px] uppercase tracking-widest text-error font-bold hover:text-error/80 transition-colors"><Trash2 size={12} /> Delete</button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 bg-primary/50 flex justify-end">
          <div className="w-full max-w-lg bg-surface-bright h-full overflow-y-auto shadow-xl">
            <div className="sticky top-0 bg-surface-bright keyline p-4 flex justify-between items-center">
              <h3 className="font-display text-lg text-primary font-semibold">{editId ? 'Edit Door' : 'New Inventory Entry'}</h3>
              <button onClick={() => setDrawerOpen(false)} className="text-on-surface-variant hover:text-primary"><X size={20} /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-xs uppercase tracking-wider text-on-surface-variant mb-1 font-semibold">Name</label><input type="text" required value={name} onChange={(e) => setName(e.target.value)} className="w-full bg-surface-container border-b-2 border-surface-container-high px-3 py-2 text-sm text-primary focus:outline-none focus:border-accent" /></div>
                <div><label className="block text-xs uppercase tracking-wider text-on-surface-variant mb-1 font-semibold">SKU</label><input type="text" value={sku} onChange={(e) => setSku(e.target.value)}                 placeholder="KNM-D-2024-XXX" className="w-full bg-surface-container border-b-2 border-surface-container-high px-3 py-2 text-sm text-primary focus:outline-none focus:border-accent" /></div>
              </div>
              <div><label className="block text-xs uppercase tracking-wider text-on-surface-variant mb-1 font-semibold">Description</label><textarea required value={description} onChange={(e) => setDescription(e.target.value)} className="w-full bg-surface-container border-b-2 border-surface-container-high px-3 py-2 text-sm text-primary focus:outline-none focus:border-accent h-20" /></div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-xs uppercase tracking-wider text-on-surface-variant mb-1 font-semibold">Showroom</label><select required value={showroomId} onChange={(e) => setShowroomId(e.target.value)} className="w-full bg-surface-container border-b-2 border-surface-container-high px-3 py-2 text-sm text-primary focus:outline-none focus:border-accent">{showrooms.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}</select></div>
                <div><label className="block text-xs uppercase tracking-wider text-on-surface-variant mb-1 font-semibold">Category</label><select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full bg-surface-container border-b-2 border-surface-container-high px-3 py-2 text-sm text-primary focus:outline-none focus:border-accent"><option value="">Select</option>{categories.map(c => <option key={c} value={c}>{c}</option>)}</select></div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-xs uppercase tracking-wider text-on-surface-variant mb-1 font-semibold">Material</label><input type="text" required value={material} onChange={(e) => setMaterial(e.target.value)} className="w-full bg-surface-container border-b-2 border-surface-container-high px-3 py-2 text-sm text-primary focus:outline-none focus:border-accent" /></div>
                <div><label className="block text-xs uppercase tracking-wider text-on-surface-variant mb-1 font-semibold">Hardware</label><input type="text" required value={hardware} onChange={(e) => setHardware(e.target.value)} className="w-full bg-surface-container border-b-2 border-surface-container-high px-3 py-2 text-sm text-primary focus:outline-none focus:border-accent" /></div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-xs uppercase tracking-wider text-on-surface-variant mb-1 font-semibold">Price</label><input type="text" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="€12,400" className="w-full bg-surface-container border-b-2 border-surface-container-high px-3 py-2 text-sm text-primary focus:outline-none focus:border-accent" /></div>
                <div><label className="block text-xs uppercase tracking-wider text-on-surface-variant mb-1 font-semibold">Tags (comma separated)</label><input type="text" value={tags} onChange={(e) => setTags(e.target.value)} className="w-full bg-surface-container border-b-2 border-surface-container-high px-3 py-2 text-sm text-primary focus:outline-none focus:border-accent" /></div>
              </div>
              <div className="flex items-center gap-2"><input type="checkbox" checked={featured} onChange={(e) => setFeatured(e.target.checked)} className="accent-accent" /><label className="text-xs text-on-surface-variant font-semibold">Featured</label></div>
              <div>
                <label className="block text-xs uppercase tracking-wider text-on-surface-variant mb-1 font-semibold">Image</label>
                <div className="flex flex-col items-center justify-center p-4 keyline bg-surface-container cursor-pointer hover:bg-surface-container-high transition" onClick={() => document.getElementById('door-image-input')?.click()}>
                  {imagePreview ? <img src={imagePreview} alt="" className="max-h-24 object-contain" /> : <><Upload size={24} className="text-on-surface-variant mb-2" /><span className="text-xs text-on-surface-variant">Click to upload</span></>}
                  <input id="door-image-input" type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
                </div>
              </div>
              <button type="submit" className="w-full bg-primary text-on-primary py-3 uppercase tracking-widest text-xs font-bold hover:bg-accent hover:text-primary transition-all duration-300 flex items-center justify-center gap-2">
                <PackageIcon size={14} /> {editId ? 'Update Door' : 'Create Door'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
