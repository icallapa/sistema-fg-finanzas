<script setup lang="ts">
/**
 * AuthHeroPane — Columna izquierda de telemetría y visualización 3D para módulos de autenticación.
 */
interface Props {
  categoryTag?: string;
  categoryIcon?: string;
  title?: string;
  description?: string;
  features?: string[];
  uptimeText?: string;
  certText?: string;
  nodeText?: string;
  pharmaciesCount?: string;
}

withDefaults(defineProps<Props>(), {
  categoryTag: 'PLATAFORMA ERP V2.4',
  categoryIcon: 'bolt',
  title: 'Modificar información del panel.',
  description: 'Registrar una descripción breve de la plataforma.',
  features: () => [
    'Características y funcionalidades de la plataforma.',
    'Otra característica.',
    'Otra característica.',
    'Otra característica.',
  ],
  uptimeText: 'Sistema Operativo: 99.98% Uptime',
  certText: 'Certificación DIGEMID / FDA Ready',
  nodeText: 'Node: LATAM-HQ-01',
  pharmaciesCount: '',
});
</script>

<template>
  <section class="erp-right-pane gt-sm">

    <!-- Center Glass Card -->
    <div class="right-pane-content flex flex-center">
      <div class="hero-telemetry-card">
        <!-- Category Tag -->
        <div class="hero-category-tag row items-center no-wrap q-mb-md">
          <q-icon :name="categoryIcon" size="15px" color="cyan-3" class="q-mr-xs" />
          <span>{{ categoryTag }}</span>
        </div>

        <!-- Big Statement Title -->
        <h2 class="hero-main-title q-mb-sm">
          {{ title }}
        </h2>

        <!-- Paragraph -->
        <p class="hero-main-paragraph q-mb-lg">
          {{ description }}
        </p>

        <!-- Features 2x2 Grid -->
        <div class="features-checklist-grid">
          <div
            v-for="(feature, idx) in features"
            :key="idx"
            class="feature-item row items-center no-wrap"
          >
            <q-icon name="check" size="16px" color="cyan-3" class="q-mr-xs" />
            <span>{{ feature }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Bottom Network & Node Info -->
    <footer class="right-pane-footer row items-center justify-between text-caption text-blue-grey-4">
      <div class="node-telemetry-tag">
        {{ nodeText }}
      </div>
    </footer>
  </section>
</template>

<style scoped>
.erp-right-pane {
  position: relative;
  background-color: #050a12;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: clamp(18px, 2.6vh, 32px) clamp(24px, 3vw, 44px);
  height: 100vh;
  max-height: 100vh;
  overflow: hidden;
  box-sizing: border-box;
}

/* Background image with opacity layer */
.erp-right-pane::before {
  content: '';
  position: absolute;
  inset: 0;
  background-image: 
    radial-gradient(circle at 50% 50%, rgba(5, 10, 18, 0.35) 0%, rgba(5, 10, 18, 0.85) 100%),
    url('/images/login-bg.jpg');
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  opacity: 0.40;
  pointer-events: none;
  z-index: 0;
}

/* Background Cyber Grid / HUD Simulation */
.erp-right-pane::after {
  content: '';
  position: absolute;
  inset: 0;
  background-image: 
    linear-gradient(rgba(56, 189, 248, 0.03) 1px, transparent 1px),
    linear-gradient(90deg, rgba(56, 189, 248, 0.03) 1px, transparent 1px);
  background-size: 40px 40px;
  mask-image: radial-gradient(ellipse at center, rgba(0, 0, 0, 0.7) 0%, rgba(0, 0, 0, 0.05) 85%);
  pointer-events: none;
  z-index: 1;
}

.right-pane-header {
  position: relative;
  z-index: 2;
}

.status-chip-pill {
  background: rgba(13, 22, 36, 0.75);
  border: 1px solid rgba(56, 189, 248, 0.2);
  border-radius: 20px;
  padding: 5px 12px;
  font-size: 0.72rem;
  color: #cbd5e1;
  backdrop-filter: blur(8px);
}

.status-chip-pill.outline-pill {
  border-color: rgba(255, 255, 255, 0.1);
  color: #94a3b8;
}

.status-indicator-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  margin-right: 7px;
}

.status-indicator-dot.online {
  background-color: #10b981;
  box-shadow: 0 0 8px #10b981;
}

/* Glass Telemetry Card */
.right-pane-content {
  position: relative;
  z-index: 2;
  margin: auto 0;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 0;
}

.hero-telemetry-card {
  background: rgba(11, 20, 34, 0.82);
  border: 1px solid rgba(56, 189, 248, 0.28);
  border-radius: 16px;
  padding: clamp(22px, 3.4vh, 36px) clamp(24px, 3.2vw, 42px);
  max-width: 600px;
  width: 100%;
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.7), 0 0 35px rgba(14, 165, 233, 0.12);
  backdrop-filter: blur(16px);
}

.hero-category-tag {
  display: inline-flex;
  font-size: 0.66rem;
  font-weight: 800;
  letter-spacing: 0.06em;
  color: #38bdf8;
  background: rgba(14, 165, 233, 0.12);
  border: 1px solid rgba(56, 189, 248, 0.25);
  border-radius: 6px;
  padding: 3px 8px;
}

.hero-main-title {
  font-size: clamp(1.3rem, 2.2vh, 1.7rem);
  font-weight: 800;
  color: #ffffff;
  line-height: 1.25;
  letter-spacing: -0.02em;
  margin: 0;
}

.hero-main-paragraph {
  font-size: clamp(0.78rem, 1.2vh, 0.86rem);
  color: #94a3b8;
  line-height: 1.5;
  margin-top: 6px;
  margin-bottom: clamp(14px, 2vh, 22px);
}

/* Checklist 2-columns */
.features-checklist-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: clamp(8px, 1.2vh, 12px) 18px;
}

.feature-item {
  font-size: clamp(0.72rem, 1.1vh, 0.78rem);
  font-weight: 600;
  color: #cbd5e1;
}

/* Right Pane Footer */
.right-pane-footer {
  position: relative;
  z-index: 2;
  padding-top: clamp(8px, 1.4vh, 14px);
  border-top: 1px solid rgba(255, 255, 255, 0.04);
}

.network-badge-rx {
  font-size: 0.66rem;
  font-weight: 800;
  color: #0369a1;
  background: #38bdf8;
  padding: 2px 6px;
  border-radius: 10px;
}

.node-telemetry-tag {
  font-family: monospace;
  font-size: 0.7rem;
  color: #64748b;
  letter-spacing: 0.04em;
}
</style>
