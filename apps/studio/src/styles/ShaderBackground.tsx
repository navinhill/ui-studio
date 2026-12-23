import { Dithering, GrainGradient, ImageDithering, MeshGradient } from "@paper-design/shaders-react"
import { formatTone, wrapHue, type BackgroundAdjacentSource, type Layer, type ModeColors, type Tone } from "@navin_hill/ui-studio-theme"

const opaqueHex = (color: Tone | Layer) => formatTone({ ...color, opacity: 1 }, "hex").slice(0, 7)

function resolveToneChoice(
  source: BackgroundAdjacentSource | undefined,
  customTone: Tone | undefined,
  colors: ModeColors,
  fallback: Tone,
): Tone {
  if (source === "accent") return colors.accent
  if (source === "secondary") return colors.secondary
  if (source === "tertiary") return colors.graphs[2] ?? { ...colors.accent, hue: wrapHue(colors.accent.hue + 48), lightness: Math.min(0.88, colors.accent.lightness + 0.08) }
  if (source === "custom" && customTone) return customTone
  return fallback
}

interface ShaderBackgroundProps {
  colors: ModeColors
}

/**
 * WebGL background layer powered by @paper-design/shaders-react.
 * It sits beside the CSS pattern variants and only mounts when a shader variant is selected.
 */
export default function ShaderBackground({ colors }: ShaderBackgroundProps) {
  const { background, accent, secondary } = colors
  const back = opaqueHex(background)
  const frontTone = resolveToneChoice(background.adjacentSource, background.adjacentColor, colors, accent)
  const secondTone = resolveToneChoice(background.tertiarySource, background.tertiaryColor, colors, secondary)
  const front = opaqueHex(frontTone)
  const second = opaqueHex(secondTone)
  const tilted = opaqueHex({ ...frontTone, hue: wrapHue(frontTone.hue + 48), lightness: Math.min(0.88, frontTone.lightness + 0.08) })
  // Pattern Opacity scales the shader so every variant respects the same background control.
  const opacity = Math.max(0, Math.min(1, background.opacity * (0.45 + 0.45 * background.patternOpacity)))
  const frame = {
    position: "fixed" as const, inset: 0, zIndex: -2, pointerEvents: "none" as const,
    opacity, transition: "opacity 200ms ease",
  }
  const fill = { width: "100%", height: "100%" }
  const common = { minPixelRatio: 0.5, maxPixelCount: 2_200_000 }

  if (background.variant === "dithering") {
    return (
      <div style={frame} data-background-shader="dithering" aria-hidden>
        <Dithering
          {...common}
          style={fill}
          colorBack={back}
          colorFront={front}
          shape={background.shaderShape}
          type={background.shaderType}
          size={background.shaderSize}
          speed={background.shaderSpeed}
          scale={1}
        />
      </div>
    )
  }

  if (background.variant === "image-dithering") {
    return (
      <div style={frame} data-background-shader="image-dithering" aria-hidden>
        {background.image ? (
          <>
            <ImageDithering
              {...common}
              key={background.imageMode}
              style={fill}
              image={background.image}
              colorBack={back}
              colorFront={front}
              colorHighlight={second}
              type={background.shaderType}
              size={Math.max(1, background.shaderSize)}
              colorSteps={background.imageMode === "original" ? 4 : 2}
              originalColors={background.imageMode === "original"}
              speed={background.shaderSpeed}
              fit="cover"
              scale={1}
            />
            {/* Original-color photos are tinted toward the active mode's background so foreground text stays legible. */}
            {background.imageMode === "original" ? (
              <div aria-hidden style={{ position: "absolute", inset: 0, background: back, opacity: 0.5 }} />
            ) : null}
          </>
        ) : (
          <div
            className="grid h-full w-full place-items-center"
            style={{ background: `radial-gradient(circle at 30% 30%, ${front}, transparent 55%), radial-gradient(circle at 75% 65%, ${second}, transparent 55%), ${back}` }}
          />
        )}
      </div>
    )
  }

  if (background.variant === "mesh-gradient") {
    return (
      <div style={frame} data-background-shader="mesh-gradient" aria-hidden>
        <MeshGradient
          {...common}
          style={fill}
          colors={[back, front, second, tilted, back]}
          speed={background.shaderSpeed}
          distortion={0.8}
          swirl={0.55}
          grainMixer={0.06}
          grainOverlay={0.1}
          scale={1}
        />
      </div>
    )
  }

  // grain-gradient
  const grainShape = background.shaderShape === "dots" ? "dots"
    : background.shaderShape === "wave" ? "wave"
      : background.shaderShape === "ripple" ? "ripple"
        : background.shaderShape === "sphere" ? "sphere"
          : background.shaderShape === "swirl" ? "blob"
            : background.shaderShape === "warp" ? "truchet"
              : "corners"
  return (
    <div style={frame} data-background-shader="grain-gradient" aria-hidden>
      <GrainGradient
        {...common}
        style={fill}
        colorBack={back}
        colors={[front, second, tilted, front]}
        speed={background.shaderSpeed}
        shape={grainShape}
        softness={0.8}
        intensity={0.35}
        noise={0.3}
        scale={1}
      />
    </div>
  )
}
