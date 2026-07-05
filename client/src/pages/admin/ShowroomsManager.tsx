import React, { useEffect, useState, useMemo } from 'react';
import axios from 'axios';
import { Plus, Edit2, Trash2, X, Upload, Search, SlidersHorizontal, Download, ChevronLeft, ChevronRight } from 'lucide-react';
import { Door, Showroom } from '../../types';
import { useBrandStore } from '../../store/brandStore';

const PAGE_SIZE = 4;

export default function ShowroomsManager() {
  const [showrooms, setShowrooms] = useState<Showroom[]>([]);
  const [doors, setDoors] = useState<Door[]>([]);
  const [loading, setLoading] = useState(true);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const { token } = useBrandStore();

  const [editId, setEditId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [region, setRegion] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState('');

  const fetchData = () => {
    setLoading(true);
    Promise.all([axios.get('/api/showrooms'), axios.get('/api/doors')])
      .then(([sr, dr]) => { setShowrooms(sr.data); setDoors(dr.data); setLoading(false); })
      .catch(console.error);
  };

  useEffect(() => { fetchData(); }, []);

  const getProductCount = (showroomId: string) => doors.filter(d => d.showroomId === showroomId).length;

  const filtered = useMemo(() => {
    if (!searchQuery) return showrooms;
    return showrooms.filter(r => r.name.toLowerCase().includes(searchQuery.toLowerCase()) || r.region.toLowerCase().includes(searchQuery.toLowerCase()));
  }, [showrooms, searchQuery]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleOpenDrawer = (showroom?: Showroom) => {
    if (showroom) {
      setEditId(showroom.id); setName(showroom.name); setRegion(showroom.region);
      setAddress(showroom.address); setPhone(showroom.phone || '');
      setImagePreview(showroom.imageUrl); setImageFile(null);
    } else {
      setEditId(null); setName(''); setRegion(''); setAddress(''); setPhone(''); setImagePreview(''); setImageFile(null);
    }
    setDrawerOpen(true);
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) { setImageFile(file); setImagePreview(URL.createObjectURL(file)); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this showroom and all its doors?')) return;
    try { await axios.delete(`/api/showrooms/${id}`, { headers: { Authorization: `Bearer ${token}` } }); fetchData(); }
    catch (err) { console.error(err); }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append('name', name); formData.append('region', region);
    formData.append('address', address); formData.append('phone', phone);
    if (imageFile) formData.append('image', imageFile);

    try {
      if (editId) {
        await axios.put(`/api/showrooms/${editId}`, formData, { headers: { 'Content-Type': 'multipart/form-data', Authorization: `Bearer ${token}` } });
      } else {
        await axios.post('/api/showrooms', formData, { headers: { 'Content-Type': 'multipart/form-data', Authorization: `Bearer ${token}` } });
      }
      setDrawerOpen(false); fetchData();
    } catch (err) { console.error(err); }
  };

  return (
    <div className="space-y-6 font-sans">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-primary text-sm font-bold uppercase tracking-wider">Global Showrooms</h3>
          <p className="text-xs text-on-surface-variant mt-0.5">{showrooms.length} locations worldwide</p>
        </div>
        <button onClick={() => handleOpenDrawer()} className="flex items-center gap-2 bg-primary text-on-primary py-2 px-4 text-xs uppercase tracking-widest font-bold hover:bg-accent hover:text-primary transition-all duration-300">
          <Plus size={14} /> Add Showroom
        </button>
      </div>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px] max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant" size={16} />
          <input type="text" value={searchQuery} onChange={(e) => { setSearchQuery(e.target.value); setPage(1); }} placeholder="Search showrooms..." className="w-full bg-surface-container border-b-2 border-surface-container-high pl-10 pr-3 py-2 text-xs text-primary focus:outline-none focus:border-accent" />
        </div>
        <button className="flex items-center gap-1.5 px-3 py-2 keyline text-xs uppercase tracking-wider text-on-surface-variant hover:text-primary hover:bg-surface-container transition-all duration-300">
          <SlidersHorizontal size={14} /> Filter
        </button>
        <button className="flex items-center gap-1.5 px-3 py-2 keyline text-xs uppercase tracking-wider text-on-surface-variant hover:text-primary hover:bg-surface-container transition-all duration-300">
          <Download size={14} /> Export
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center p-12"><div className="spinner" /></div>
      ) : filtered.length === 0 ? (
        <p className="text-on-surface-variant text-sm">No showrooms found.</p>
      ) : (
        <>
          <div className="bg-surface-bright keyline overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="keyline text-left text-xs uppercase tracking-widest text-on-surface-variant font-semibold">
                  <th className="p-3 font-normal">Showroom Name</th>
                  <th className="p-3 font-normal">Region</th>
                  <th className="p-3 font-normal">Product Count</th>
                  <th className="p-3 font-normal">Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginated.map((room) => (
                  <tr key={room.id} className="keyline text-primary hover:bg-surface-container/50 transition-colors">
                    <td className="p-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-surface-container overflow-hidden flex-shrink-0">
                          <img src={room.imageUrl} alt="" className="w-full h-full object-cover" />
                        </div>
                        <div>
                          <p className="font-semibold text-sm">{room.name}</p>
                          <p className="text-[10px] text-on-surface-variant uppercase tracking-wider mt-0.5">{room.address}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-3 text-on-surface-variant text-xs">{room.region}</td>
                    <td className="p-3">
                      <span className="font-semibold text-sm">{getProductCount(room.id)}</span>
                      <span className="text-on-surface-variant text-xs ml-1">Items</span>
                    </td>
                    <td className="p-3">
                      <div className="flex gap-2">
                        <button onClick={() => handleOpenDrawer(room)} className="text-on-surface-variant hover:text-accent transition-colors"><Edit2 size={16} /></button>
                        <button onClick={() => handleDelete(room.id)} className="text-on-surface-variant hover:text-error transition-colors"><Trash2 size={16} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between text-xs text-on-surface-variant">
              <span>Showing {(page - 1) * PAGE_SIZE + 1} to {Math.min(page * PAGE_SIZE, filtered.length)} of {filtered.length} Showrooms</span>
              <div className="flex items-center gap-1">
                <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="p-1.5 keyline hover:bg-surface-container disabled:opacity-30 transition-all"><ChevronLeft size={16} /></button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                  <button key={p} onClick={() => setPage(p)} className={`px-3 py-1.5 keyline text-xs font-semibold transition-all ${page === p ? 'bg-primary text-on-primary' : 'hover:bg-surface-container'}`}>{p}</button>
                ))}
                <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="p-1.5 keyline hover:bg-surface-container disabled:opacity-30 transition-all"><ChevronRight size={16} /></button>
              </div>
            </div>
          )}
        </>
      )}

      {/* Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 bg-primary/50 flex justify-end">
          <div className="w-full max-w-lg bg-surface-bright h-full overflow-y-auto shadow-xl">
            <div className="sticky top-0 bg-surface-bright keyline p-4 flex justify-between items-center">
              <h3 className="font-display text-lg text-primary font-semibold">{editId ? 'Edit Showroom' : 'New Showroom'}</h3>
              <button onClick={() => setDrawerOpen(false)} className="text-on-surface-variant hover:text-primary"><X size={20} /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div><label className="block text-xs uppercase tracking-wider text-on-surface-variant mb-1 font-semibold">Name</label><input type="text" required value={name} onChange={(e) => setName(e.target.value)} className="w-full bg-surface-container border-b-2 border-surface-container-high px-3 py-2 text-sm text-primary focus:outline-none focus:border-accent" /></div>
              <div><label className="block text-xs uppercase tracking-wider text-on-surface-variant mb-1 font-semibold">Region</label><input type="text" required value={region} onChange={(e) => setRegion(e.target.value)} className="w-full bg-surface-container border-b-2 border-surface-container-high px-3 py-2 text-sm text-primary focus:outline-none focus:border-accent" /></div>
              <div><label className="block text-xs uppercase tracking-wider text-on-surface-variant mb-1 font-semibold">Address</label><textarea required value={address} onChange={(e) => setAddress(e.target.value)} className="w-full bg-surface-container border-b-2 border-surface-container-high px-3 py-2 text-sm text-primary focus:outline-none focus:border-accent h-20" /></div>
              <div><label className="block text-xs uppercase tracking-wider text-on-surface-variant mb-1 font-semibold">Phone</label><input type="text" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full bg-surface-container border-b-2 border-surface-container-high px-3 py-2 text-sm text-primary focus:outline-none focus:border-accent" /></div>
              <div>
                <label className="block text-xs uppercase tracking-wider text-on-surface-variant mb-1 font-semibold">Image</label>
                <div className="flex flex-col items-center justify-center p-4 keyline bg-surface-container cursor-pointer hover:bg-surface-container-high transition" onClick={() => document.getElementById('showroom-image-input')?.click()}>
                  {imagePreview ? <img src={imagePreview} alt="" className="max-h-24 object-contain" /> : <><Upload size={24} className="text-on-surface-variant mb-2" /><span className="text-xs text-on-surface-variant">Click to upload</span></>}
                  <input id="showroom-image-input" type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
                </div>
              </div>
              <button type="submit" className="w-full bg-primary text-on-primary py-3 uppercase tracking-widest text-xs font-bold hover:bg-accent hover:text-primary transition-all duration-300 flex items-center justify-center gap-2">
                <Plus size={14} /> {editId ? 'Update Showroom' : 'Create Showroom'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
