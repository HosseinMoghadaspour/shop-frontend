import { useCallback, useEffect, useState } from "react";
import { ImagePlus, Images, Loader2, RefreshCw, Save, Trash2, Upload } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { ImageCropDialog } from "@/components/admin/ImageCropDialog";
import { getApiAssetUrl } from "@/lib/api-url";
import {
  createAdminSlider,
  deleteAdminSlider,
  getAdminSliders,
  updateAdminSlider,
  uploadAdminSliderImage,
  type AdminSlider,
} from "@/features/admin/services/admin-sliders.api";

function getError(error: unknown) {
  return error instanceof Error ? error.message : "عملیات ناموفق بود.";
}


function PendingImagePreview({ file, onReject }: { file: File; onReject: () => void }) {
  const [previewUrl, setPreviewUrl] = useState("");
  useEffect(() => {
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  return (
    <div className="space-y-2 rounded-xl border border-primary/30 bg-primary/5 p-3">
      <div className="aspect-[16/9] overflow-hidden rounded-lg bg-muted">
        {previewUrl && <img src={previewUrl} alt="پیش‌نمایش تصویر انتخاب‌شده" className="h-full w-full object-contain" />}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="min-w-0 truncate text-xs text-muted-foreground">{file.name} · آماده تأیید</p>
        <Button type="button" size="sm" variant="outline" onClick={onReject}>
          <Trash2 className="ml-2 size-4" /> رد تصویر
        </Button>
      </div>
    </div>
  );
}

function SliderEditor({
  slider,
  busy,
  onBusy,
  onChanged,
  onError,
  onNotice,
}: {
  slider: AdminSlider;
  busy: boolean;
  onBusy: (id: string | null) => void;
  onChanged: () => Promise<void>;
  onError: (message: string | null) => void;
  onNotice: (message: string | null) => void;
}) {
  const [title, setTitle] = useState(slider.DescImage ?? "");
  const [description, setDescription] = useState(slider.Description ?? "");
  const [buttonText, setButtonText] = useState(slider.DescBut ?? "");
  const [buttonColor, setButtonColor] = useState(slider.ButtonColor ?? "#047857");
  const [targetUrl, setTargetUrl] = useState(slider.UrlSend ?? "");
  const [active, setActive] = useState(Boolean(slider.Status));
  const [file, setFile] = useState<File | null>(null);
  const [cropOpen, setCropOpen] = useState(false);

  async function save() {
    onBusy(slider.RowID);
    onError(null);
    onNotice(null);
    try {
      // Upload first so a slider that has no image yet can be activated safely.
      if (file) await uploadAdminSliderImage(slider.RowID, file);
      await updateAdminSlider(slider.RowID, {
        DescImage: title,
        Description: description,
        DescBut: buttonText,
        ButtonColor: buttonColor,
        UrlSend: targetUrl,
        Status: active,
      });
      setFile(null);
      onNotice("تغییرات اسلایدر ذخیره شد.");
      await onChanged();
    } catch (error) {
      onError(getError(error));
    } finally {
      onBusy(null);
    }
  }

  async function remove() {
    if (!window.confirm("این اسلایدر و تصویر بارگذاری‌شده‌اش حذف شود؟")) return;
    onBusy(slider.RowID);
    onError(null);
    onNotice(null);
    try {
      await deleteAdminSlider(slider.RowID);
      onNotice("اسلایدر حذف شد.");
      await onChanged();
    } catch (error) {
      onError(getError(error));
    } finally {
      onBusy(null);
    }
  }

  return (
    <Card className="overflow-hidden">
      <CardHeader className="flex flex-row items-center justify-between gap-3">
        <div className="min-w-0">
          <CardTitle className="text-base">اسلایدر شماره {slider.RowID}</CardTitle>
          <p className="mt-1 text-xs text-muted-foreground">نوع: اسلایدر صفحه اصلی</p>
        </div>
        <Badge variant={active ? "default" : "secondary"}>{active ? "فعال" : "غیرفعال"}</Badge>
      </CardHeader>
      <CardContent className="space-y-4">
        {cropOpen && file && (
          <ImageCropDialog
            files={[file]}
            aspectRatio={16 / 9}
            outputWidth={1600}
            title="برش تصویر اسلایدر (۱۶:۹)"
            onComplete={(files) => { setFile(files[0] ?? null); setCropOpen(false); }}
            onCancel={() => { setCropOpen(false); setFile(null); }}
          />
        )}
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
          <div className="space-y-3">
            <div className="aspect-[16/9] overflow-hidden rounded-xl border bg-muted">
              {getApiAssetUrl(slider.UrlImage) ? (
                <img src={getApiAssetUrl(slider.UrlImage)} alt={title || "تصویر اسلایدر"} className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full flex-col items-center justify-center gap-2 text-sm text-muted-foreground">
                  <ImagePlus className="size-8" />
                  تصویری بارگذاری نشده است
                </div>
              )}
            </div>
            <div className="space-y-2">
              <Label className="block text-sm font-medium">تصویر اسلایدر (JPEG، PNG، WebP یا AVIF؛ حداکثر ۸ مگابایت)</Label>
              <input id={"slider-image-" + slider.RowID} className="hidden" type="file" accept="image/jpeg,image/png,image/webp,image/avif" onChange={(event) => { const selected = event.target.files?.[0] ?? null; setFile(selected); setCropOpen(Boolean(selected)); event.currentTarget.value = ""; }} />
              <Button type="button" variant="outline" onClick={() => document.getElementById("slider-image-" + slider.RowID)?.click()}>
                <ImagePlus className="ml-2 size-4" /> انتخاب / آپلود تصویر
              </Button>
              {file && <PendingImagePreview file={file} onReject={() => setFile(null)} />}
            </div>
          </div>
          <div className="space-y-3">
            <Label className="block space-y-1.5 text-sm font-medium">
              تیتر روی تصویر
              <Input value={title} onChange={(event) => setTitle(event.target.value)} maxLength={2000} placeholder="مثلاً پیشنهادهای ویژه" />
            </Label>
            <Label className="block space-y-1.5 text-sm font-medium">
              توضیحات
              <Textarea value={description} onChange={(event) => setDescription(event.target.value)} rows={3} placeholder="متن کوتاه روی بنر" />
            </Label>
            <div className="grid gap-3 sm:grid-cols-2">
              <Label className="block space-y-1.5 text-sm font-medium">
                متن دکمه
                <Input value={buttonText} onChange={(event) => setButtonText(event.target.value)} maxLength={100} placeholder="مشاهده محصولات" />
              </Label>
              <Label className="block space-y-1.5 text-sm font-medium">
                لینک دکمه
                <Input value={targetUrl} onChange={(event) => setTargetUrl(event.target.value)} placeholder="/products" />
              </Label>
            </div>
            <div className="rounded-xl border p-3">
              <Label htmlFor={`slider-button-color-${slider.RowID}`} className="mb-2 block text-sm font-medium">
                رنگ دکمه (با توجه به تصویر انتخاب کن)
              </Label>
              <div className="flex flex-wrap items-center gap-3">
                <Input
                  id={`slider-button-color-${slider.RowID}`}
                  type="color"
                  value={buttonColor}
                  onChange={(event) => setButtonColor(event.target.value.toUpperCase())}
                  className="h-11 w-16 cursor-pointer p-1"
                  aria-label="انتخاب رنگ دکمه اسلایدر"
                />
                <Input
                  value={buttonColor}
                  onChange={(event) => {
                    const value = event.target.value;
                    if (/^#[0-9a-fA-F]{0,6}$/.test(value)) setButtonColor(value.toUpperCase());
                  }}
                  onBlur={() => {
                    if (!/^#[0-9A-F]{6}$/.test(buttonColor)) setButtonColor("#047857");
                  }}
                  maxLength={7}
                  className="w-32 font-mono uppercase"
                  aria-label="کد رنگ دکمه"
                />
                <span className="text-xs text-muted-foreground">پیش‌نمایش:</span>
                <span
                  className="inline-flex h-10 items-center rounded-lg px-4 text-sm font-bold text-white shadow"
                  style={{ backgroundColor: /^#[0-9A-F]{6}$/.test(buttonColor) ? buttonColor : "#047857" }}
                >
                  {buttonText.trim() || "مشاهده محصولات"}
                </span>
              </div>
              <p className="mt-2 text-xs text-muted-foreground">رنگ را از انتخابگر بردار یا کد HEX وارد کن؛ تغییر بعد از ذخیره در سایت نمایش داده می‌شود.</p>
            </div>
            <div className="flex items-center justify-between rounded-xl border p-3">
              <div>
                <p className="text-sm font-semibold">نمایش در صفحه اصلی</p>
                <p className="mt-1 text-xs text-muted-foreground">برای فعال‌کردن، ابتدا باید تصویر وجود داشته باشد.</p>
              </div>
              <Switch checked={active} onCheckedChange={setActive} aria-label="وضعیت نمایش اسلایدر" />
            </div>
          </div>
        </div>
        <div className="flex flex-wrap justify-end gap-2 border-t pt-4">
          <Button variant="destructive" onClick={() => void remove()} disabled={busy}>
            <Trash2 className="ml-2 size-4" /> حذف اسلایدر
          </Button>
          <Button onClick={() => void save()} disabled={busy}>
            {busy ? <Loader2 className="ml-2 size-4 animate-spin" /> : file ? <Upload className="ml-2 size-4" /> : <Save className="ml-2 size-4" />}
            {file ? "ذخیره و بارگذاری تصویر" : "ذخیره تغییرات"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export function AdminSlidersPage() {
  const [sliders, setSliders] = useState<AdminSlider[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [buttonText, setButtonText] = useState("");
  const [buttonColor, setButtonColor] = useState("#047857");
  const [targetUrl, setTargetUrl] = useState("");
  const [newFile, setNewFile] = useState<File | null>(null);
  const [newCropOpen, setNewCropOpen] = useState(false);

  const loadSliders = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setSliders(await getAdminSliders());
    } catch (error) {
      setError(getError(error));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void loadSliders(); }, [loadSliders]);

  async function createSlider(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!newFile) {
      setError("برای ساخت اسلایدر، تصویر آن را هم انتخاب کن.");
      return;
    }
    if (newFile.size > 8 * 1024 * 1024) {
      setError("حجم تصویر باید حداکثر ۸ مگابایت باشد.");
      return;
    }
    setBusyId("new");
    setError(null);
    setNotice(null);
    let createdSliderId: string | null = null;
    try {
      const slider = await createAdminSlider({
        DescImage: title,
        Description: description,
        DescBut: buttonText,
        ButtonColor: buttonColor,
        UrlSend: targetUrl,
      });
      createdSliderId = slider.RowID;
      await uploadAdminSliderImage(slider.RowID, newFile);
      setTitle("");
      setDescription("");
      setButtonText("");
      setButtonColor("#047857");
      setTargetUrl("");
      setNewFile(null);
      const fileInput = document.getElementById("new-slider-image") as HTMLInputElement | null;
      if (fileInput) fileInput.value = "";
      setNotice("اسلایدر ساخته شد و تصویر آن بارگذاری شد. برای نمایش در سایت، وضعیتش را فعال کن.");
      await loadSliders();
    } catch (error) {
      if (createdSliderId) {
        try {
          await deleteAdminSlider(createdSliderId);
        } catch {
          // If cleanup fails, the slider stays as an image-less draft in the list.
        }
      }
      setError(getError(error));
      await loadSliders();
    } finally {
      setBusyId(null);
    }
  }

  return (
    <section dir="rtl" className="admin-page">
      <header className="admin-page-header">
        <div>
          <p className="admin-eyebrow">
            <Images className="size-5" />
            مدیریت فروشگاه
          </p>
          <h1 className="admin-title">مدیریت اسلایدرها</h1>
          <p className="admin-description">ساخت بنر، بارگذاری تصویر، ویرایش متن و لینک دکمه و کنترل نمایش در صفحه اصلی.</p>
        </div>
        <Button variant="outline" onClick={() => void loadSliders()} disabled={loading}>
          <RefreshCw className={`me-2 size-4 ${loading ? "animate-spin" : ""}`} /> بروزرسانی
        </Button>
      </header>

      {error && <Alert variant="destructive"><AlertDescription>{error}</AlertDescription></Alert>}
      {notice && <Alert role="status" className="border-emerald-200 bg-emerald-50 text-emerald-900"><AlertDescription>{notice}</AlertDescription></Alert>}

      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2"><ImagePlus className="size-5" /> افزودن اسلایدر جدید</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={(event) => void createSlider(event)} className="space-y-4">
            {newCropOpen && newFile && (
              <ImageCropDialog files={[newFile]} aspectRatio={16 / 9} outputWidth={1600} title="برش تصویر اسلایدر (۱۶:۹)" onComplete={(files) => { setNewFile(files[0] ?? null); setNewCropOpen(false); }} onCancel={() => { setNewCropOpen(false); setNewFile(null); }} />
            )}
            <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
              <div className="space-y-2">
                <Label className="block text-sm font-medium">تصویر اسلایدر (الزامی)</Label>
                <input id="new-slider-image" className="hidden" type="file" accept="image/jpeg,image/png,image/webp,image/avif" onChange={(event) => { const selected = event.target.files?.[0] ?? null; setNewFile(selected); setNewCropOpen(Boolean(selected)); event.currentTarget.value = ""; }} />
                <Button type="button" variant="outline" onClick={() => document.getElementById("new-slider-image")?.click()}>
                  <ImagePlus className="ml-2 size-4" /> انتخاب / آپلود تصویر
                </Button>
                {newFile ? (
                  <div className="space-y-2">
                    <PendingImagePreview file={newFile} onReject={() => setNewFile(null)} />
                    <p className="text-xs text-muted-foreground">تصویر انتخاب‌شده تا زمانی که روی «ساخت اسلاید» نزنی، فقط پیش‌نمایش است و در سرور ثبت نمی‌شود.</p>
                  </div>
                ) : (
                  <p className="text-xs text-muted-foreground">تصویر را انتخاب کن؛ پیش‌نمایش و نام فایل اینجا نمایش داده می‌شود. حداکثر حجم فایل ۸ مگابایت است.</p>
                )}
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <Label className="space-y-1.5 text-sm font-medium">تیتر روی تصویر<Input value={title} onChange={(event) => setTitle(event.target.value)} maxLength={2000} placeholder="عنوان بنر" /></Label>
                <Label className="space-y-1.5 text-sm font-medium">متن دکمه<Input value={buttonText} onChange={(event) => setButtonText(event.target.value)} maxLength={100} placeholder="مشاهده" /></Label>
                <div className="space-y-1.5 text-sm font-medium">
                  <Label htmlFor="new-slider-button-color">رنگ دکمه</Label>
                  <div className="flex items-center gap-2">
                    <Input id="new-slider-button-color" type="color" value={buttonColor} onChange={(event) => setButtonColor(event.target.value.toUpperCase())} className="h-10 w-14 cursor-pointer p-1" aria-label="انتخاب رنگ دکمه اسلایدر جدید" />
                    <Input value={buttonColor} onChange={(event) => { const value = event.target.value; if (/^#[0-9a-fA-F]{0,6}$/.test(value)) setButtonColor(value.toUpperCase()); }} onBlur={() => { if (!/^#[0-9A-F]{6}$/.test(buttonColor)) setButtonColor("#047857"); }} maxLength={7} className="w-32 font-mono uppercase" aria-label="کد رنگ دکمه اسلایدر جدید" />
                    <span className="inline-flex h-9 items-center rounded-lg px-3 text-xs font-bold text-white" style={{ backgroundColor: buttonColor }}>پیش‌نمایش دکمه</span>
                  </div>
                </div>
                <Label className="space-y-1.5 text-sm font-medium sm:col-span-2">توضیحات<Textarea value={description} onChange={(event) => setDescription(event.target.value)} rows={2} placeholder="توضیح کوتاه بنر" /></Label>
                <Label className="space-y-1.5 text-sm font-medium sm:col-span-2">لینک دکمه<Input value={targetUrl} onChange={(event) => setTargetUrl(event.target.value)} placeholder="/products" /></Label>
              </div>
            </div>
            <div className="flex justify-end border-t pt-4">
              <Button type="submit" disabled={busyId !== null}>
                {busyId === "new" ? <Loader2 className="ml-2 size-4 animate-spin" /> : <Upload className="ml-2 size-4" />}
                ساخت اسلاید
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <section className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold">اسلایدرهای ثبت‌شده</h2>
          <Badge variant="secondary">{sliders.length} مورد</Badge>
        </div>
        {loading ? (
          <Card><CardContent className="flex items-center justify-center gap-2 py-12 text-sm text-muted-foreground"><Loader2 className="size-5 animate-spin" /> در حال دریافت اسلایدرها…</CardContent></Card>
        ) : sliders.length === 0 ? (
          <Card><CardContent className="flex flex-col items-center justify-center gap-3 py-12 text-center"><ImagePlus className="size-10 text-muted-foreground" /><p className="font-semibold">هنوز اسلایدری ثبت نشده است.</p><p className="text-sm text-muted-foreground">از فرم بالا اولین اسلایدر را بساز.</p></CardContent></Card>
        ) : sliders.map((slider) => (
          <SliderEditor key={slider.RowID} slider={slider} busy={busyId !== null} onBusy={setBusyId} onChanged={loadSliders} onError={setError} onNotice={setNotice} />
        ))}
      </section>
    </section>
  );
}
