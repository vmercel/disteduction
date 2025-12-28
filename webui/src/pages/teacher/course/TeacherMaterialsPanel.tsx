import { useEffect, useState } from 'react';
import { Card } from '../../../components/ui/Card';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { useToast } from '../../../modules/toast/ToastProvider';
import { deleteMaterial, getCourseMaterials, uploadMaterial, type Material } from '../../../services/material.service';

export function TeacherMaterialsPanel({ courseId }: { courseId: string }) {
  const { notify } = useToast();
  const [materials, setMaterials] = useState<Material[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [title, setTitle] = useState('');
  const [totalPages, setTotalPages] = useState<number>(1);
  const [file, setFile] = useState<File | null>(null);

  const refresh = async () => {
    setLoading(true);
    try {
      const data = await getCourseMaterials(courseId);
      setMaterials(data);
    } catch (e: any) {
      notify(e.message || 'Failed to load materials', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refresh();
  }, [courseId]);

  const onUpload = async () => {
    if (!file || !title) return;
    try {
      setUploading(true);
      await uploadMaterial(courseId, title, file, totalPages);
      setTitle('');
      setTotalPages(1);
      setFile(null);
      notify('Material uploaded', 'success');
      await refresh();
    } catch (e: any) {
      notify(e.message || 'Upload failed', 'error');
    } finally {
      setUploading(false);
    }
  };

  const onDelete = async (materialId: string) => {
    try {
      await deleteMaterial(materialId);
      notify('Material deleted', 'success');
      await refresh();
    } catch (e: any) {
      notify(e.message || 'Delete failed', 'error');
    }
  };

  return (
    <Card className="grid gap-4">
      <div className="text-sm font-semibold text-zinc-100">Materials</div>

      <Card className="grid gap-3 bg-white/5">
        <div className="text-sm font-semibold text-zinc-100">Upload PDF</div>
        <div className="grid gap-3 md:grid-cols-2">
          <Input label="Title" value={title} onChange={(e) => setTitle(e.target.value)} />
          <Input
            label="Total Pages"
            type="number"
            value={String(totalPages)}
            onChange={(e) => setTotalPages(Math.max(1, parseInt(e.target.value || '1', 10)))}
          />
          <label className="block md:col-span-2">
            <div className="mb-1 text-xs font-semibold text-zinc-300">File</div>
            <input
              type="file"
              accept="application/pdf"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              className="block w-full rounded-xl border border-zinc-800 bg-zinc-950/40 px-3 py-2 text-sm text-zinc-200 file:mr-3 file:rounded-lg file:border-0 file:bg-white/10 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-zinc-100"
            />
          </label>
        </div>
        <div className="flex justify-end">
          <Button onClick={onUpload} loading={uploading} disabled={!title || !file}>
            Upload
          </Button>
        </div>
      </Card>

      {loading ? (
        <div className="text-sm text-zinc-400">Loading…</div>
      ) : materials.length === 0 ? (
        <div className="text-sm text-zinc-400">No materials yet.</div>
      ) : (
        <div className="grid gap-2">
          {materials.map((m) => (
            <div key={m.id} className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/5 px-3 py-2">
              <div className="min-w-0">
                <div className="truncate text-sm font-semibold text-zinc-100">{m.title}</div>
                <div className="text-xs text-zinc-400">{m.total_pages ?? '-'} pages</div>
              </div>
              <div className="flex items-center gap-2">
                <a className="text-xs text-zinc-200 underline" href={m.file_url} target="_blank" rel="noreferrer">
                  View
                </a>
                <button className="text-xs text-rose-200 underline" onClick={() => onDelete(m.id)}>
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}

