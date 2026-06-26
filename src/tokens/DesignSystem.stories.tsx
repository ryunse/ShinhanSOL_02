import type { Meta, StoryObj } from '@storybook/react'

const meta: Meta = {
  title: 'Design System/Tokens',
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
}
export default meta
type Story = StoryObj

// ─── 헬퍼 컴포넌트 ──────────────────────────────────────────────

function Swatch({ token, label }: { token: string; label: string }) {
  return (
    <div className="flex flex-col gap-1 min-w-0">
      <div
        className="w-full h-12 rounded-md border border-border"
        style={{ background: `var(${token})` }}
      />
      <p className="text-caption-1 font-semibold text-content truncate">{label}</p>
      <p className="text-caption-2 text-content-subtle font-mono truncate">{token}</p>
    </div>
  )
}

function Divider({ label }: { label: string }) {
  return (
    <h2 className="text-title-3 font-semibold text-content mt-2 mb-4 tracking-korean">
      {label}
    </h2>
  )
}

// ─── Stories ────────────────────────────────────────────────────

export const ColorPalette: Story = {
  name: '색상 팔레트',
  render: () => (
    <div className="flex flex-col gap-10 p-6 bg-surface-raised rounded-xl">

      <section>
        <Divider label="Primary" />
        <div className="grid grid-cols-5 gap-3">
          <Swatch token="--color-primary-100" label="Primary 100" />
          <Swatch token="--color-primary-200" label="Primary 200" />
          <Swatch token="--color-primary-300" label="Primary 300" />
          <Swatch token="--color-primary-700" label="Primary 700" />
          <Swatch token="--color-primary-800" label="Primary 800 ★" />
        </div>
      </section>

      <section>
        <Divider label="Greyscale" />
        <div className="grid grid-cols-5 gap-3">
          <Swatch token="--color-grey-100" label="Grey 100" />
          <Swatch token="--color-grey-200" label="Grey 200" />
          <Swatch token="--color-grey-300" label="Grey 300" />
          <Swatch token="--color-grey-400" label="Grey 400" />
          <Swatch token="--color-grey-500" label="Grey 500" />
          <Swatch token="--color-grey-600" label="Grey 600" />
          <Swatch token="--color-grey-700" label="Grey 700" />
          <Swatch token="--color-grey-800" label="Grey 800" />
          <Swatch token="--color-grey-900" label="Grey 900" />
        </div>
      </section>

      <section>
        <Divider label="Semantic" />
        <div className="grid grid-cols-5 gap-3">
          <Swatch token="--color-error"   label="Error (Red)" />
          <Swatch token="--color-warning" label="Warning (Yellow)" />
          <Swatch token="--color-navy"    label="Navy" />
        </div>
      </section>

      <section>
        <Divider label="Surface / Content (시맨틱 별칭)" />
        <div className="grid grid-cols-4 gap-3">
          <Swatch token="--color-surface"          label="Surface" />
          <Swatch token="--color-surface-raised"   label="Surface Raised" />
          <Swatch token="--color-surface-overlay"  label="Surface Overlay" />
          <Swatch token="--color-border"           label="Border" />
          <Swatch token="--color-border-strong"    label="Border Strong" />
          <Swatch token="--color-content"          label="Content" />
          <Swatch token="--color-content-subtle"   label="Content Subtle" />
          <Swatch token="--color-content-disabled" label="Content Disabled" />
        </div>
      </section>

    </div>
  ),
}

export const TypographyScale: Story = {
  name: '타이포그래피 스케일',
  render: () => (
    <div className="flex flex-col gap-0 p-6 bg-surface rounded-xl">
      {([
        { cls: 'text-headline-1', weight: 'font-bold',     font: 'font-sans',  label: 'Headline 1 · 28px · Bold · lh40' },
        { cls: 'text-headline-1', weight: 'font-semibold', font: 'font-sans',  label: 'Headline 1 · 28px · SemiBold · lh40' },
        { cls: 'text-title-1',    weight: 'font-bold',     font: 'font-sans',  label: 'Title 1 · 22px · Bold · lh32' },
        { cls: 'text-title-2',    weight: 'font-semibold', font: 'font-sans',  label: 'Title 2 · 20px · SemiBold · lh28' },
        { cls: 'text-title-3',    weight: 'font-semibold', font: 'font-sans',  label: 'Title 3 · 18px · SemiBold · lh26' },
        { cls: 'text-title-4',    weight: 'font-semibold', font: 'font-sans',  label: 'Title 4 · 16px · SemiBold · lh24' },
        { cls: 'text-body-1',     weight: 'font-semibold', font: 'font-sans',  label: 'Body 1 · 16px · SemiBold · lh24' },
        { cls: 'text-body-1',     weight: 'font-normal',   font: 'font-sans',  label: 'Body 1 · 16px · Regular · lh24' },
        { cls: 'text-body-2',     weight: 'font-semibold', font: 'font-sans',  label: 'Body 2 · 14px · SemiBold · lh20' },
        { cls: 'text-body-2',     weight: 'font-normal',   font: 'font-sans',  label: 'Body 2 · 14px · Regular · lh20' },
        { cls: 'text-caption-1',  weight: 'font-normal',   font: 'font-sans',  label: 'Caption 1 · 13px · Regular · lh20' },
        { cls: 'text-caption-2',  weight: 'font-normal',   font: 'font-sans',  label: 'Caption 2 · 12px · Regular · lh20' },
        { cls: 'text-appbar',     weight: 'font-medium',   font: 'font-brand', label: 'Appbar · 16px · Medium · OneShinhan' },
        { cls: 'text-t6',         weight: 'font-light',    font: 'font-brand', label: 'T6 · 14px · Light · OneShinhan' },
      ] as const).map(({ cls, weight, font, label }) => (
        <div
          key={label}
          className="flex items-baseline justify-between gap-4 border-b border-border py-3 last:border-0"
        >
          <span className={`${cls} ${weight} ${font} text-content tracking-korean`}>
            신한SOL 이체 서비스
          </span>
          <span className="text-caption-2 text-content-subtle shrink-0">{label}</span>
        </div>
      ))}
    </div>
  ),
}

export const Effects: Story = {
  name: '이펙트 (그림자 · 반경)',
  render: () => (
    <div className="flex flex-col gap-10 p-6 bg-surface-raised rounded-xl">

      <section>
        <Divider label="Shadow" />
        <div className="grid grid-cols-3 gap-6">
          <div className="p-6 rounded-lg bg-surface shadow-base flex flex-col gap-1">
            <p className="text-body-2 font-semibold text-content">shadow-base</p>
            <p className="text-caption-2 text-content-subtle">Figma: shaeow_2</p>
            <p className="text-caption-2 text-content-subtle">0 2px 6px rgba 10%</p>
          </div>
        </div>
      </section>

      <section>
        <Divider label="Border Radius" />
        <div className="flex gap-8 flex-wrap items-end">
          {([
            { cls: 'rounded-sm',   label: 'radius-sm',   sub: '4px' },
            { cls: 'rounded-md',   label: 'radius-md',   sub: '8px' },
            { cls: 'rounded-lg',   label: 'radius-lg',   sub: '12px' },
            { cls: 'rounded-xl',   label: 'radius-xl',   sub: '16px' },
            { cls: 'rounded-2xl',  label: 'radius-2xl',  sub: '24px' },
            { cls: 'rounded-full', label: 'radius-full',  sub: '9999px' },
          ] as const).map(({ cls, label, sub }) => (
            <div key={cls} className="flex flex-col items-center gap-2">
              <div className={`w-16 h-16 bg-primary ${cls}`} />
              <p className="text-caption-1 font-semibold text-content">{label}</p>
              <p className="text-caption-2 text-content-subtle">{sub}</p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <Divider label="Letter Spacing" />
        <div className="flex flex-col gap-3">
          <div className="flex items-baseline gap-4 border-b border-border pb-3">
            <span className="text-body-1 font-normal font-sans text-content tracking-korean">
              신한SOL 이체 — tracking-korean 적용
            </span>
            <span className="text-caption-2 text-content-subtle">tracking-korean · -0.5px</span>
          </div>
          <div className="flex items-baseline gap-4">
            <span className="text-body-1 font-normal font-sans text-content">
              신한SOL 이체 — 기본값
            </span>
            <span className="text-caption-2 text-content-subtle">tracking-normal</span>
          </div>
        </div>
      </section>

    </div>
  ),
}
