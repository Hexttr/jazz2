"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import { Save, ChevronDown, ChevronRight, Plus, Trash2, FileText } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { newYearPromoFrom, type NewYearHall, type NewYearPromo } from "@/lib/new-year-promo"
import { ImageDropzone } from "@/components/admin/image-dropzone"
import { IconPicker } from "@/components/admin/icon-picker"
import type { SectionsContent, AppContent } from "@/lib/content-types"
import { cn, getImageUrl, imageUnoptimized } from "@/lib/utils"

const DEFAULTS = {
  primary: "#d4a574",
  white: "#ffffff",
  white70: "#b8b8b8",
  foreground: "#ede9e0",
  muted: "#9c9588",
} as const

function ColorInput({
  value,
  onChange,
  title = "Цвет текста",
  defaultValue = DEFAULTS.primary,
}: {
  value?: string
  onChange: (v: string) => void
  title?: string
  defaultValue?: string
}) {
  const color = value || defaultValue
  return (
    <label
      className="relative flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/40 ring-1 ring-white/10"
      title={title}
    >
      <span
        className="h-6 w-6 rounded-full border border-white/30 shadow-inner"
        style={{ backgroundColor: color }}
      />
      <input
        type="color"
        value={color}
        onChange={(e) => onChange(e.target.value)}
        className="absolute inset-0 cursor-pointer opacity-0"
      />
    </label>
  )
}

const DEFAULT_EVENTS_EXTRAS: { title: string; note: string; icon: string }[] = [
  { title: "Индивидуальное оформление и стильная сервировка", note: "Учтём ваши предпочтения", icon: "Palette" },
  { title: "Цветочное оформление зала", note: "Подберём композицию под концепцию праздника", icon: "Flower2" },
  { title: "Авторский праздничный торт", note: "Создадим по вашим пожеланиям", icon: "Cake" },
  { title: "Музыкальное сопровождение", note: "Составим плейлист", icon: "Music2" },
  { title: "Ведущий", note: "Порекомендуем специалиста под формат вашего мероприятия", icon: "Mic2" },
]

const SECTION_LABELS: Record<string, string> = {
  hero: "Hero (главный экран)",
  about: "О нас",
  menu: "Блок меню",
  events: "Банкеты",
  gallery: "Галерея",
  reservation: "Бронирование",
  contacts: "Контакты",
  footer: "Подвал",
}

const SECTION_PREVIEW_IMAGES: Record<string, string> = {
  hero: "/admin/sections/section-hero.jpg",
  about: "/admin/sections/section-about.jpg",
  menu: "/admin/sections/section-menu.jpg",
  events: "/admin/sections/section-events.jpg",
  gallery: "/admin/sections/section-gallery.jpg",
  reservation: "/admin/sections/section-reservation.jpg",
  contacts: "/admin/sections/section-contacts.jpg",
  footer: "/admin/sections/section-footer.jpg",
}

export default function AdminSectionsPage() {
  const [sections, setSections] = useState<SectionsContent | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saveMessage, setSaveMessage] = useState<"success" | "error" | null>(null)
  const [saveErrorText, setSaveErrorText] = useState<string>("")
  const [openSection, setOpenSection] = useState<string | null>(null)

  useEffect(() => {
    fetch("/api/content", { credentials: "include", cache: "no-store" })
      .then((r) => r.json())
      .then((data: AppContent) => {
        if (!data.sections) return
        const s = { ...data.sections }
        const events = s.events as Record<string, unknown> | undefined
        if (events) {
          const extras = (events.extras as { title?: string; note?: string; icon?: string }[]) ?? []
          if (extras.length === 0) {
            s.events = { ...events, extrasTitle: events.extrasTitle ?? "Дополнительные возможности", extras: [...DEFAULT_EVENTS_EXTRAS] }
          }
        }
        setSections(s)
      })
      .catch(() => setSections({}))
      .finally(() => setLoading(false))
  }, [])

  function updateSection(
    key: string,
    field: string,
    value: string | string[] | number | boolean | Record<string, unknown>[] | undefined
  ) {
    setSections((s) => {
      if (!s) return s
      const block = { ...(s[key] as Record<string, unknown>), [field]: value }
      return { ...s, [key]: block }
    })
  }

  function updateSectionNested(key: string, nestedKey: string, field: string, value: unknown) {
    setSections((s) => {
      if (!s) return s
      const block = s[key] as Record<string, unknown>
      const nested = (block[nestedKey] as Record<string, unknown>) || {}
      const next = { ...block, [nestedKey]: { ...nested, [field]: value } }
      return { ...s, [key]: next }
    })
  }

  function updateHeroPromo(patch: Partial<NewYearPromo>) {
    setSections((s) => {
      if (!s) return s
      const hero = { ...((s.hero as Record<string, unknown>) || {}) }
      const current = newYearPromoFrom(hero.newYear)
      return { ...s, hero: { ...hero, newYear: { ...current, ...patch } } }
    })
  }

  function updateHeroPromoHall(index: number, field: keyof NewYearHall, value: string) {
    setSections((s) => {
      if (!s) return s
      const hero = { ...((s.hero as Record<string, unknown>) || {}) }
      const current = newYearPromoFrom(hero.newYear)
      const halls = current.halls.map((hall, i) => (i === index ? { ...hall, [field]: value } : hall))
      return { ...s, hero: { ...hero, newYear: { ...current, halls } } }
    })
  }

  function updateAboutFeature(index: number, field: string, value: string) {
    setSections((s) => {
      if (!s?.about) return s
      const about = s.about as Record<string, unknown>
      const features = [...((about.features as Record<string, string>[]) || [])]
      if (!features[index]) return s
      features[index] = { ...features[index], [field]: value }
      return { ...s, about: { ...about, features } }
    })
  }

  function updateEventsHall(hallIndex: number, field: string, value: unknown) {
    setSections((s) => {
      if (!s?.events) return s
      const events = s.events as Record<string, unknown>
      const halls = [...((events.halls as Record<string, unknown>[]) || [])]
      if (!halls[hallIndex]) return s
      halls[hallIndex] = { ...halls[hallIndex], [field]: value }
      return { ...s, events: { ...events, halls } }
    })
  }

  function updateEventsHallFeature(hallIndex: number, featureIndex: number, value: string) {
    setSections((s) => {
      if (!s?.events) return s
      const events = s.events as Record<string, unknown>
      const halls = [...((events.halls as Record<string, unknown>[]) || [])]
      const hall = halls[hallIndex] as Record<string, unknown>
      if (!hall) return s
      const features = [...((hall.features as string[]) || [])]
      features[featureIndex] = value
      halls[hallIndex] = { ...hall, features }
      return { ...s, events: { ...events, halls } }
    })
  }

  function updateEventsExtrasItem(index: number, field: string, value: string) {
    setSections((s) => {
      if (!s?.events) return s
      const events = s.events as Record<string, unknown>
      const extras = [...((events.extras as Record<string, unknown>[]) || [])]
      if (!extras[index]) return s
      extras[index] = { ...extras[index], [field]: value }
      return { ...s, events: { ...events, extras } }
    })
  }

  function addEventsExtras() {
    setSections((s) => {
      if (!s?.events) return s
      const events = s.events as Record<string, unknown>
      const extras = [...((events.extras as Record<string, unknown>[]) || [])]
      extras.push({ title: "", note: "", icon: "Palette" })
      return { ...s, events: { ...events, extras } }
    })
  }

  function removeEventsExtras(index: number) {
    setSections((s) => {
      if (!s?.events) return s
      const events = s.events as Record<string, unknown>
      const extras = ((events.extras as Record<string, unknown>[]) || []).filter((_, i) => i !== index)
      return { ...s, events: { ...events, extras } }
    })
  }

  function updateGalleryImage(index: number, field: string, value: string) {
    setSections((s) => {
      if (!s?.gallery) return s
      const gallery = s.gallery as Record<string, unknown>
      const images = [...((gallery.images as { src: string; alt: string; span: string }[]) || [])]
      if (!images[index]) return s
      images[index] = { ...images[index], [field]: value }
      return { ...s, gallery: { ...gallery, images } }
    })
  }

  function addGalleryImage() {
    setSections((s) => {
      if (!s?.gallery) return s
      const gallery = s.gallery as Record<string, unknown>
      const images = [...((gallery.images as { src: string; alt: string; span: string }[]) || [])]
      images.push({ src: "", alt: "", span: "" })
      return { ...s, gallery: { ...gallery, images } }
    })
  }

  function removeGalleryImage(index: number) {
    setSections((s) => {
      if (!s?.gallery) return s
      const gallery = s.gallery as Record<string, unknown>
      const images = ((gallery.images as { src: string; alt: string; span: string }[]) || []).filter((_, i) => i !== index)
      return { ...s, gallery: { ...gallery, images } }
    })
  }

  async function save() {
    if (!sections) return
    setSaving(true)
    setSaveMessage(null)
    setSaveErrorText("")
    try {
      const res = await fetch("/api/content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        cache: "no-store",
        body: JSON.stringify({ sections }),
      })
      const data = await res.json().catch(() => ({}))
      if (res.ok) {
        setSaveMessage("success")
      } else {
        setSaveMessage("error")
        setSaveErrorText(typeof data.error === "string" ? data.error : "Не удалось сохранить")
      }
    } catch {
      setSaveMessage("error")
      setSaveErrorText("Ошибка сети или сервера")
    } finally {
      setSaving(false)
    }
  }

  if (loading || !sections) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-muted-foreground">Загрузка…</p>
      </div>
    )
  }

  const sectionKeys = Object.keys(SECTION_LABELS)

  return (
    <div className="space-y-6">
      {/* Sticky header */}
      <div className="sticky top-0 z-20 -mx-4 border-b border-white/15 bg-background/80 px-4 py-4 backdrop-blur-xl md:-mx-8 md:px-8 md:py-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="flex items-center gap-2 text-2xl font-bold uppercase tracking-wide">
            <FileText className="h-6 w-6 text-primary" />
            Разделы сайта
          </h1>
          <Button size="sm" onClick={save} disabled={saving}>
            <Save className="mr-2 h-4 w-4" />
            {saving ? "Сохранение..." : "Сохранить"}
          </Button>
        </div>
        {saveMessage === "success" && (
          <p className="mt-3 rounded-lg bg-green-500/10 px-3 py-2 text-sm text-green-500">
            Изменения сохранены.
          </p>
        )}
        {saveMessage === "error" && (
          <div className="mt-3 rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
            <p className="font-medium">Не удалось сохранить.</p>
            {saveErrorText && <p className="mt-1 opacity-80">{saveErrorText}</p>}
          </div>
        )}
      </div>

      {/* Section cards */}
      <div className="grid gap-3 grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 pt-4">
        {sectionKeys.map((key) => {
          const block = (sections[key] as Record<string, unknown>) || {}
          const isOpen = openSection === key
          const cardImage = SECTION_PREVIEW_IMAGES[key]

          return (
            <div
              key={key}
              className={cn(
                "group overflow-hidden rounded-xl border bg-card/80 transition-all duration-300 hover:border-primary/40 hover:shadow-lg hover:shadow-primary/5",
                isOpen ? "ring-2 ring-primary border-primary" : "border-white/20"
              )}
            >
              <div
                className="relative aspect-[4/3] cursor-pointer overflow-hidden bg-muted"
                onClick={() => setOpenSection(isOpen ? null : key)}
              >
                <Image
                  src={cardImage}
                  alt={SECTION_LABELS[key]}
                  fill
                  className="object-cover transition-transform duration-300 group-hover:scale-105"
                  sizes="180px"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 flex items-center justify-between p-2">
                  <h3 className="truncate font-sans text-sm font-semibold text-white">
                    {SECTION_LABELS[key]}
                  </h3>
                  <div className="shrink-0 rounded-full bg-white/20 p-1">
                    {isOpen ? (
                      <ChevronDown className="h-4 w-4 text-white" />
                    ) : (
                      <ChevronRight className="h-4 w-4 text-white" />
                    )}
                  </div>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Редактирование выбранного раздела — ниже карточек */}
      {openSection && (() => {
        const block = (sections[openSection] as Record<string, unknown>) || {}
        const isHeroSection = openSection === "hero"
        return (
        <div className="rounded-xl border border-white/20 bg-card/60 p-5 backdrop-blur-sm [&_input]:border-white/30 [&_input]:focus-visible:border-primary">
          <h2 className="mb-4 font-sans text-lg font-semibold">
            {SECTION_LABELS[openSection]}
          </h2>
          <div className="space-y-4">
            {openSection === "hero" && (
                      <div className="space-y-4">
                        <div className="grid gap-4 sm:grid-cols-2">
                          <div className="space-y-2">
                            <Label>Подпись (над заголовком)</Label>
                            <div className="flex gap-3 items-center">
                              <Input className="flex-1" value={(block.label as string) ?? ""} onChange={(e) => updateSection(openSection, "label", e.target.value)} />
                              <ColorInput value={block.labelColor as string} onChange={(v) => updateSection(openSection, "labelColor", v)} defaultValue={DEFAULTS.primary} />
                            </div>
                          </div>
                          <div className="space-y-2">
                            <Label>Заголовок</Label>
                            <div className="flex gap-3 items-center">
                              <Input className="flex-1" value={(block.title as string) ?? ""} onChange={(e) => updateSection(openSection, "title", e.target.value)} />
                              <ColorInput value={block.titleColor as string} onChange={(v) => updateSection(openSection, "titleColor", v)} defaultValue={isHeroSection ? DEFAULTS.white : DEFAULTS.foreground} />
                            </div>
                          </div>
                        </div>
                        <div className="space-y-2">
                          <Label>Текст под заголовком</Label>
                          <div className="flex gap-3 items-center">
                            <Input className="flex-1" value={(block.text as string) ?? ""} onChange={(e) => updateSection(openSection, "text", e.target.value)} />
                            <ColorInput value={block.textColor as string} onChange={(v) => updateSection(openSection, "textColor", v)} defaultValue={isHeroSection ? DEFAULTS.white70 : DEFAULTS.foreground} />
                          </div>
                        </div>
                        <div className="grid gap-4 sm:grid-cols-2">
                          <div className="space-y-2">
                            <Label>Фоновое изображение</Label>
                            <ImageDropzone
                              value={(block.image as string) ?? ""}
                              onChange={(url) => updateSection(openSection, "image", url)}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label>Логотип</Label>
                            <ImageDropzone
                              value={(block.logo as string) ?? ""}
                              onChange={(url) => updateSection(openSection, "logo", url)}
                            />
                          </div>
                        </div>
                        {(() => {
                          const promo = newYearPromoFrom(block.newYear)
                          return (
                            <div className="space-y-4 rounded-lg border border-primary/40 bg-primary/5 p-4">
                              <div className="flex items-start justify-between gap-4">
                                <div className="space-y-1">
                                  <p className="font-medium">Новогодние корпоративы</p>
                                  <p className="text-sm text-muted-foreground">
                                    Пока включено, на первом экране скрываются подзаголовок и кнопки «Забронировать» и «Смотреть меню». Вместо них — два зала со ссылкой на бронь. Выключите после праздников — прежний экран вернётся.
                                  </p>
                                </div>
                                <Switch
                                  checked={promo.enabled}
                                  onCheckedChange={(checked) => updateHeroPromo({ enabled: checked })}
                                  aria-label="Показывать новогодние корпоративы на первом экране"
                                />
                              </div>
                              <div className="flex items-center justify-between gap-4 border-t border-white/10 pt-3">
                                <div className="space-y-1">
                                  <p className="font-medium">Снежинки</p>
                                  <p className="text-sm text-muted-foreground">
                                    Лёгкий снег поверх страницы. Не перекрывает кнопки. Выключите вместе с праздниками.
                                  </p>
                                </div>
                                <Switch
                                  checked={block.snow !== false}
                                  onCheckedChange={(checked) => updateSection(openSection, "snow", checked)}
                                  aria-label="Показывать снежинки на сайте"
                                />
                              </div>
                              <div className="grid gap-4 sm:grid-cols-2">
                                <div className="space-y-2">
                                  <Label>Подпись блока</Label>
                                  <Input value={promo.label} onChange={(e) => updateHeroPromo({ label: e.target.value })} />
                                </div>
                                <div className="space-y-2">
                                  <Label>Даты</Label>
                                  <Input value={promo.dates} onChange={(e) => updateHeroPromo({ dates: e.target.value })} />
                                </div>
                              </div>
                              <div className="grid gap-4 sm:grid-cols-2">
                                <div className="space-y-2">
                                  <Label>Примечание</Label>
                                  <Input value={promo.note} onChange={(e) => updateHeroPromo({ note: e.target.value })} />
                                </div>
                                <div className="space-y-2">
                                  <Label>Текст кнопки</Label>
                                  <Input value={promo.button} onChange={(e) => updateHeroPromo({ button: e.target.value })} />
                                </div>
                              </div>
                              {promo.halls.map((hall, index) => (
                                <div key={index} className="grid gap-3 rounded-lg border border-white/15 p-3 sm:grid-cols-2">
                                  <div className="space-y-2">
                                    <Label>Зал {index + 1}: название</Label>
                                    <Input value={hall.name} onChange={(e) => updateHeroPromoHall(index, "name", e.target.value)} />
                                  </div>
                                  <div className="space-y-2">
                                    <Label>Тип зала</Label>
                                    <Input value={hall.kind} onChange={(e) => updateHeroPromoHall(index, "kind", e.target.value)} />
                                  </div>
                                  <div className="space-y-2">
                                    <Label>Цена</Label>
                                    <Input value={hall.price} onChange={(e) => updateHeroPromoHall(index, "price", e.target.value)} />
                                  </div>
                                  <div className="space-y-2">
                                    <Label>Уточнение</Label>
                                    <Input value={hall.detail} onChange={(e) => updateHeroPromoHall(index, "detail", e.target.value)} />
                                  </div>
                                </div>
                              ))}
                            </div>
                          )
                        })()}
                      </div>
                    )}
                    {openSection === "about" && (
                      <div className="space-y-4">
                        <div className="grid gap-4 sm:grid-cols-2">
                          <div className="space-y-2">
                            <Label>Подпись</Label>
                            <div className="flex gap-3 items-center">
                              <Input className="flex-1" value={(block.label as string) ?? ""} onChange={(e) => updateSection(openSection, "label", e.target.value)} />
                              <ColorInput value={block.labelColor as string} onChange={(v) => updateSection(openSection, "labelColor", v)} defaultValue={DEFAULTS.primary} />
                            </div>
                          </div>
                          <div className="space-y-2">
                            <Label>Заголовок</Label>
                            <div className="flex gap-3 items-center">
                              <Input className="flex-1" value={(block.title as string) ?? ""} onChange={(e) => updateSection(openSection, "title", e.target.value)} />
                              <ColorInput value={block.titleColor as string} onChange={(v) => updateSection(openSection, "titleColor", v)} defaultValue={isHeroSection ? DEFAULTS.white : DEFAULTS.foreground} />
                            </div>
                          </div>
                        </div>
                        <div className="space-y-2">
                          <Label>Первый абзац</Label>
                          <div className="flex gap-3 items-start">
                            <Input className="flex-1 min-h-[80px]" value={(block.text as string) ?? ""} onChange={(e) => updateSection(openSection, "text", e.target.value)} />
                            <ColorInput value={block.textColor as string} onChange={(v) => updateSection(openSection, "textColor", v)} defaultValue={isHeroSection ? DEFAULTS.white70 : DEFAULTS.foreground} />
                          </div>
                        </div>
                        <div className="space-y-2">
                          <Label>Второй абзац</Label>
                          <div className="flex gap-3 items-start">
                            <Input className="flex-1 min-h-[80px]" value={(block.text2 as string) ?? ""} onChange={(e) => updateSection(openSection, "text2", e.target.value)} />
                            <ColorInput value={block.text2Color as string} onChange={(v) => updateSection(openSection, "text2Color", v)} defaultValue={DEFAULTS.foreground} />
                          </div>
                        </div>
                        <div className="space-y-2">
                          <Label>Изображение блока</Label>
                          <ImageDropzone
                            value={(block.image as string) ?? ""}
                            onChange={(url) => updateSection(openSection, "image", url)}
                          />
                        </div>
                        <div className="space-y-3">
                          <Label>Блоки с иконками (О нас)</Label>
                          {((block.features as { icon?: string; title?: string; description?: string }[]) || []).map(
                            (f, i) => (
                              <div key={i} className="rounded-lg border border-border bg-background p-3">
                                <IconPicker
                                  label="Иконка"
                                  value={f.icon}
                                  onChange={(iconId) => updateAboutFeature(i, "icon", iconId)}
                                />
                                <div className="mt-2 grid gap-2 sm:grid-cols-2">
                                  <Input
                                    placeholder="Заголовок"
                                    value={f.title ?? ""}
                                    onChange={(e) => updateAboutFeature(i, "title", e.target.value)}
                                  />
                                  <Input
                                    placeholder="Описание"
                                    value={f.description ?? ""}
                                    onChange={(e) => updateAboutFeature(i, "description", e.target.value)}
                                  />
                                </div>
                              </div>
                            )
                          )}
                        </div>
                      </div>
                    )}
                    {openSection === "menu" && (
                      <div className="space-y-4">
                        <div className="grid gap-4 sm:grid-cols-2">
                          <div className="space-y-2">
                            <Label>Подпись</Label>
                            <div className="flex gap-3 items-center">
                              <Input className="flex-1" value={(block.label as string) ?? ""} onChange={(e) => updateSection(openSection, "label", e.target.value)} />
                              <ColorInput value={block.labelColor as string} onChange={(v) => updateSection(openSection, "labelColor", v)} defaultValue={DEFAULTS.primary} />
                            </div>
                          </div>
                          <div className="space-y-2">
                            <Label>Заголовок</Label>
                            <div className="flex gap-3 items-center">
                              <Input className="flex-1" value={(block.title as string) ?? ""} onChange={(e) => updateSection(openSection, "title", e.target.value)} />
                              <ColorInput value={block.titleColor as string} onChange={(v) => updateSection(openSection, "titleColor", v)} defaultValue={isHeroSection ? DEFAULTS.white : DEFAULTS.foreground} />
                            </div>
                          </div>
                        </div>
                        <div className="space-y-2">
                          <Label>Подпись под меню</Label>
                          <div className="flex gap-3 items-center">
                            <Input className="flex-1" value={(block.footerNote as string) ?? ""} onChange={(e) => updateSection(openSection, "footerNote", e.target.value)} />
                            <ColorInput value={block.footerNoteColor as string} onChange={(v) => updateSection(openSection, "footerNoteColor", v)} defaultValue={DEFAULTS.muted} />
                          </div>
                        </div>
                      </div>
                    )}
                    {openSection === "events" && (
                      <div className="space-y-6">
                        <div className="grid gap-4 sm:grid-cols-2">
                          <div className="space-y-2">
                            <Label>Подпись</Label>
                            <div className="flex gap-3 items-center">
                              <Input className="flex-1" value={(block.label as string) ?? ""} onChange={(e) => updateSection(openSection, "label", e.target.value)} />
                              <ColorInput value={block.labelColor as string} onChange={(v) => updateSection(openSection, "labelColor", v)} defaultValue={DEFAULTS.primary} />
                            </div>
                          </div>
                          <div className="space-y-2">
                            <Label>Заголовок</Label>
                            <div className="flex gap-3 items-center">
                              <Input className="flex-1" value={(block.title as string) ?? ""} onChange={(e) => updateSection(openSection, "title", e.target.value)} />
                              <ColorInput value={block.titleColor as string} onChange={(v) => updateSection(openSection, "titleColor", v)} defaultValue={isHeroSection ? DEFAULTS.white : DEFAULTS.foreground} />
                            </div>
                          </div>
                        </div>
                        <div className="space-y-2">
                          <Label>Подзаголовок</Label>
                          <div className="flex gap-3 items-center">
                            <Input className="flex-1" value={(block.subtitle as string) ?? ""} onChange={(e) => updateSection(openSection, "subtitle", e.target.value)} />
                            <ColorInput value={block.subtitleColor as string} onChange={(v) => updateSection(openSection, "subtitleColor", v)} defaultValue={DEFAULTS.muted} />
                          </div>
                        </div>
                        <div className="border-t border-white/20 pt-4 space-y-6">
                          <Label className="text-base">Карточки залов</Label>
                          {((block.halls as Record<string, unknown>[]) || []).map((hall, hi) => (
                            <div key={hi} className="rounded-lg border border-white/30 bg-black/20 p-4 space-y-3">
                              <h4 className="font-sans font-semibold text-white/90">Зал {hi + 1}: {(hall.name as string) || "—"}</h4>
                              <div className="grid gap-3 sm:grid-cols-2">
                                <div className="space-y-1">
                                  <Label className="text-xs">Название</Label>
                                  <Input value={(hall.name as string) ?? ""} onChange={(e) => updateEventsHall(hi, "name", e.target.value)} />
                                </div>
                                <div className="space-y-1">
                                  <Label className="text-xs">Подзаголовок</Label>
                                  <Input value={(hall.subtitle as string) ?? ""} onChange={(e) => updateEventsHall(hi, "subtitle", e.target.value)} />
                                </div>
                                <div className="space-y-1">
                                  <Label className="text-xs">Вместимость</Label>
                                  <Input type="number" value={(hall.capacity as number) ?? ""} onChange={(e) => updateEventsHall(hi, "capacity", parseInt(e.target.value, 10) || 0)} />
                                </div>
                                <div className="space-y-1 sm:col-span-2">
                                  <Label className="text-xs">Изображение</Label>
                                  <ImageDropzone value={(hall.image as string) ?? ""} onChange={(url) => updateEventsHall(hi, "image", url)} />
                                </div>
                                <div className="space-y-1 sm:col-span-2">
                                  <Label className="text-xs">Описание</Label>
                                  <Input value={(hall.description as string) ?? ""} onChange={(e) => updateEventsHall(hi, "description", e.target.value)} className="h-auto min-h-[60px]" />
                                </div>
                                <div className="space-y-1 sm:col-span-2">
                                  <Label className="text-xs">Идеально для</Label>
                                  <Input value={(hall.ideal as string) ?? ""} onChange={(e) => updateEventsHall(hi, "ideal", e.target.value)} />
                                </div>
                                <div className="space-y-1 sm:col-span-2">
                                  <Label className="text-xs">Особенности (каждая с новой строки или через запятую)</Label>
                                  <Input value={((hall.features as string[]) || []).join(", ")} onChange={(e) => updateEventsHall(hi, "features", e.target.value.split(/[,\n]/).map((s) => s.trim()).filter(Boolean))} className="h-auto min-h-[60px]" />
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                        <div className="border-t border-white/20 pt-4 space-y-4">
                          <div className="flex items-center justify-between">
                            <Label className="text-base">Дополнительные возможности</Label>
                            <Button type="button" size="sm" variant="outline" onClick={addEventsExtras} className="border-white/50 text-white hover:bg-white/10"><Plus className="mr-1 h-4 w-4" />Добавить</Button>
                          </div>
                          <div className="space-y-2">
                            <Label className="text-xs">Заголовок блока</Label>
                            <Input value={(block.extrasTitle as string) ?? "Дополнительные возможности"} onChange={(e) => updateSection(openSection, "extrasTitle", e.target.value)} />
                          </div>
                          <div className="space-y-3">
                            {((block.extras as { title?: string; note?: string; icon?: string }[]) || []).map((extra, ei) => (
                              <div key={ei} className="rounded-lg border border-white/30 bg-black/20 p-4 space-y-3">
                                <div className="flex items-center justify-between">
                                  <h4 className="font-sans font-semibold text-white/90">Пункт {ei + 1}</h4>
                                  <Button type="button" size="icon" variant="destructive" className="h-8 w-8 shrink-0" onClick={() => removeEventsExtras(ei)}><Trash2 className="h-4 w-4" /></Button>
                                </div>
                                <IconPicker
                                  label="Иконка"
                                  value={extra.icon}
                                  onChange={(iconId) => updateEventsExtrasItem(ei, "icon", iconId)}
                                />
                                <div className="grid gap-2 sm:grid-cols-2">
                                  <div className="space-y-1 sm:col-span-2">
                                    <Label className="text-xs">Заголовок</Label>
                                    <Input value={extra.title ?? ""} onChange={(e) => updateEventsExtrasItem(ei, "title", e.target.value)} placeholder="Например: Индивидуальное оформление" />
                                  </div>
                                  <div className="space-y-1 sm:col-span-2">
                                    <Label className="text-xs">Подпись</Label>
                                    <Input value={extra.note ?? ""} onChange={(e) => updateEventsExtrasItem(ei, "note", e.target.value)} placeholder="Например: Учтём ваши предпочтения" />
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                    {openSection === "gallery" && (
                      <div className="space-y-6">
                        <div className="grid gap-4 sm:grid-cols-2">
                          <div className="space-y-2">
                            <Label>Подпись</Label>
                            <div className="flex gap-3 items-center">
                              <Input className="flex-1" value={(block.label as string) ?? ""} onChange={(e) => updateSection(openSection, "label", e.target.value)} />
                              <ColorInput value={block.labelColor as string} onChange={(v) => updateSection(openSection, "labelColor", v)} defaultValue={DEFAULTS.primary} />
                            </div>
                          </div>
                          <div className="space-y-2">
                            <Label>Заголовок</Label>
                            <div className="flex gap-3 items-center">
                              <Input className="flex-1" value={(block.title as string) ?? ""} onChange={(e) => updateSection(openSection, "title", e.target.value)} />
                              <ColorInput value={block.titleColor as string} onChange={(v) => updateSection(openSection, "titleColor", v)} defaultValue={isHeroSection ? DEFAULTS.white : DEFAULTS.foreground} />
                            </div>
                          </div>
                        </div>
                        <div className="border-t border-white/20 pt-4">
                          <div className="mb-3 flex items-center justify-between">
                            <Label className="text-base">Изображения галереи</Label>
                            <Button type="button" size="sm" variant="outline" onClick={addGalleryImage} className="border-white/50 text-white hover:bg-white/10"><Plus className="mr-1 h-4 w-4" />Добавить</Button>
                          </div>
                          <div className="space-y-3">
                            {((block.images as { src: string; alt: string; span: string }[]) || []).map((img, gi) => (
                              <div key={gi} className="flex flex-wrap items-end gap-3 rounded-lg border border-white/30 bg-black/20 p-3">
                                <div className="w-24 shrink-0">
                                  <Label className="text-xs">Превью</Label>
                                  {img.src ? <Image src={getImageUrl(img.src)} alt={img.alt || ""} width={96} height={72} className="mt-1 rounded object-cover" unoptimized={imageUnoptimized(img.src)} /> : <div className="mt-1 h-[72px] rounded bg-white/10 flex items-center justify-center text-xs text-white/50">Нет</div>}
                                </div>
                                <div className="flex-1 min-w-[200px] space-y-1">
                                  <Label className="text-xs">URL изображения</Label>
                                  <ImageDropzone value={img.src} onChange={(url) => updateGalleryImage(gi, "src", url)} />
                                </div>
                                <div className="flex-1 min-w-[120px] space-y-1">
                                  <Label className="text-xs">Подпись (alt)</Label>
                                  <Input value={img.alt} onChange={(e) => updateGalleryImage(gi, "alt", e.target.value)} />
                                </div>
                                <div className="space-y-1">
                                  <Label className="text-xs">Размер</Label>
                                  <select value={img.span || ""} onChange={(e) => updateGalleryImage(gi, "span", e.target.value)} className="h-9 rounded border border-white bg-transparent px-2 text-sm text-white">
                                    <option value="">Обычный</option>
                                    <option value="md:col-span-2 md:row-span-2">Большой (2×2)</option>
                                  </select>
                                </div>
                                <Button type="button" size="icon" variant="destructive" className="h-8 w-8 shrink-0" onClick={() => removeGalleryImage(gi)}><Trash2 className="h-4 w-4" /></Button>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                    {openSection === "reservation" && (
                      <div className="space-y-6">
                        <div className="grid gap-4 sm:grid-cols-2">
                          <div className="space-y-2">
                            <Label>Подпись</Label>
                            <div className="flex gap-3 items-center">
                              <Input className="flex-1" value={(block.label as string) ?? ""} onChange={(e) => updateSection(openSection, "label", e.target.value)} />
                              <ColorInput value={block.labelColor as string} onChange={(v) => updateSection(openSection, "labelColor", v)} defaultValue={DEFAULTS.primary} />
                            </div>
                          </div>
                          <div className="space-y-2">
                            <Label>Заголовок</Label>
                            <div className="flex gap-3 items-center">
                              <Input className="flex-1" value={(block.title as string) ?? ""} onChange={(e) => updateSection(openSection, "title", e.target.value)} />
                              <ColorInput value={block.titleColor as string} onChange={(v) => updateSection(openSection, "titleColor", v)} defaultValue={isHeroSection ? DEFAULTS.white : DEFAULTS.foreground} />
                            </div>
                          </div>
                        </div>
                        <div className="space-y-2">
                          <Label>Текст (основной)</Label>
                          <div className="flex gap-3 items-start">
                            <Input className="flex-1 min-h-[60px]" value={(block.text as string) ?? ""} onChange={(e) => updateSection(openSection, "text", e.target.value)} />
                            <ColorInput value={block.textColor as string} onChange={(v) => updateSection(openSection, "textColor", v)} defaultValue={isHeroSection ? DEFAULTS.white70 : DEFAULTS.foreground} />
                          </div>
                        </div>
                        <div className="border-t border-white/20 pt-4 space-y-4">
                          <Label className="text-base">Блоки под текстом</Label>
                          <div className="rounded-lg border border-white/30 bg-black/20 p-4 space-y-3">
                            <Label className="text-xs">Два зала — заголовок</Label>
                            <Input value={(block.twoHallsTitle as string) ?? "Два зала"} onChange={(e) => updateSection(openSection, "twoHallsTitle", e.target.value)} />
                            <Label className="text-xs">Два зала — текст</Label>
                            <Input value={(block.twoHallsText as string) ?? "Амбианс — до 20 гостей, Гранд — до 80 гостей"} onChange={(e) => updateSection(openSection, "twoHallsText", e.target.value)} />
                          </div>
                          <div className="rounded-lg border border-white/30 bg-black/20 p-4 space-y-3">
                            <Label className="text-xs">Часы работы — заголовок</Label>
                            <Input value={(block.hoursTitle as string) ?? "Часы работы"} onChange={(e) => updateSection(openSection, "hoursTitle", e.target.value)} />
                            <Label className="text-xs">Часы работы — текст</Label>
                            <Input value={(block.hoursText as string) ?? "Ежедневно с 10:00 до 24:00"} onChange={(e) => updateSection(openSection, "hoursText", e.target.value)} />
                          </div>
                          <div className="rounded-lg border border-white/30 bg-black/20 p-4 space-y-3">
                            <Label className="text-xs">Телефон — заголовок</Label>
                            <Input value={(block.phoneTitle as string) ?? "Телефон для бронирования"} onChange={(e) => updateSection(openSection, "phoneTitle", e.target.value)} />
                            <Label className="text-xs">Телефоны (по одному на строку)</Label>
                            <Input value={((block.phones as string[]) || ["+7 (4752) 52-56-97", "+7 (915) 661-28-21"]).join("\n")} onChange={(e) => updateSection(openSection, "phones", e.target.value.split("\n").map((s) => s.trim()).filter(Boolean))} className="h-auto min-h-[60px]" placeholder="+7 (4752) 52-56-97" />
                          </div>
                          <div className="rounded-lg border border-white/30 bg-black/20 p-4 space-y-3">
                            <Label className="text-xs">Вместимость — заголовок</Label>
                            <Input value={(block.capacityTitle as string) ?? "Вместимость"} onChange={(e) => updateSection(openSection, "capacityTitle", e.target.value)} />
                            <Label className="text-xs">Вместимость — текст</Label>
                            <Input value={(block.capacityText as string) ?? "До 80 гостей"} onChange={(e) => updateSection(openSection, "capacityText", e.target.value)} />
                          </div>
                        </div>
                      </div>
                    )}
                    {openSection === "contacts" && (
                      <div className="space-y-4">
                        <div className="grid gap-4 sm:grid-cols-2">
                          <div className="space-y-2">
                            <Label>Подпись</Label>
                            <div className="flex gap-3 items-center">
                              <Input className="flex-1" value={(block.label as string) ?? ""} onChange={(e) => updateSection(openSection, "label", e.target.value)} />
                              <ColorInput value={block.labelColor as string} onChange={(v) => updateSection(openSection, "labelColor", v)} defaultValue={DEFAULTS.primary} />
                            </div>
                          </div>
                          <div className="space-y-2">
                            <Label>Заголовок</Label>
                            <div className="flex gap-3 items-center">
                              <Input className="flex-1" value={(block.title as string) ?? ""} onChange={(e) => updateSection(openSection, "title", e.target.value)} />
                              <ColorInput value={block.titleColor as string} onChange={(v) => updateSection(openSection, "titleColor", v)} defaultValue={isHeroSection ? DEFAULTS.white : DEFAULTS.foreground} />
                            </div>
                          </div>
                        </div>
                        <div className="space-y-2">
                          <Label>Адрес</Label>
                          <Input
                            value={(block.address as string) ?? ""}
                            onChange={(e) => updateSection(openSection, "address", e.target.value)}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Телефоны (по одному на строку)</Label>
                          <Input
                            value={((block.phones as string[]) || []).join("\n")}
                            onChange={(e) =>
                              updateSection(
                                openSection,
                                "phones",
                                e.target.value.split("\n").map((s) => s.trim()).filter(Boolean)
                              )
                            }
                            className="h-auto min-h-[60px]"
                            placeholder="+7 (4752) 52-56-97"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Email</Label>
                          <Input
                            value={(block.email as string) ?? ""}
                            onChange={(e) => updateSection(openSection, "email", e.target.value)}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Часы работы (текст)</Label>
                          <Input
                            value={(block.hours as string) ?? ""}
                            onChange={(e) => updateSection(openSection, "hours", e.target.value)}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Бизнес-ланч: заголовок</Label>
                          <Input
                            value={((block.businessLunch as Record<string, string>)?.title) ?? ""}
                            onChange={(e) =>
                              updateSectionNested(openSection, "businessLunch", "title", e.target.value)
                            }
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Бизнес-ланч: цена, ₽</Label>
                          <Input
                            value={((block.businessLunch as Record<string, string>)?.price) ?? ""}
                            onChange={(e) =>
                              updateSectionNested(openSection, "businessLunch", "price", e.target.value)
                            }
                          />
                        </div>
                      </div>
                    )}
            {openSection === "footer" && (
              <div className="space-y-2">
                <Label>Слоган (под логотипом)</Label>
                <div className="flex gap-3 items-center">
                  <Input className="flex-1" value={(block.tagline as string) ?? ""} onChange={(e) => updateSection(openSection, "tagline", e.target.value)} />
                  <ColorInput value={block.taglineColor as string} onChange={(v) => updateSection(openSection, "taglineColor", v)} defaultValue={DEFAULTS.muted} />
                </div>
              </div>
            )}
          </div>
        </div>
        )
      })()}
    </div>
  )
}
