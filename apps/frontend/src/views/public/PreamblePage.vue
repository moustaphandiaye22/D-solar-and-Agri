<template>
  <div class="space-y-16 pb-20">
    <!-- ── Hero Section ─────────────────────────────────────────────── -->
    <section class="relative overflow-hidden rounded-4xl bg-ink px-8 py-16 text-white shadow-soft lg:px-14 lg:py-20">
      <div class="relative z-10 mx-auto grid max-w-5xl items-center gap-10 lg:grid-cols-[1.15fr_0.85fr]">
        <div class="text-center lg:text-left">
          <span class="mb-6 inline-block rounded-full border border-brand-700/40 bg-brand-900/60 px-4 py-1.5 text-sm font-semibold text-brand-300">
            Notre Fondateur & Visionnaire
          </span>
          <h1 class="font-display text-4xl font-extrabold leading-tight tracking-tight sm:text-6xl">
            Ibrahima Dia
          </h1>
          <p class="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-slate-300 sm:text-xl lg:mx-0">
            Ingénieur en GM et figure clé du secteur énergétique au Sénégal et au Bénin, 
            moteur de l'innovation dans les énergies renouvelables.
          </p>
        </div>

        <div class="mx-auto w-full max-w-xs sm:max-w-sm">
          <div class="overflow-hidden rounded-[2rem] border border-white/15 bg-white/10 p-2 shadow-2xl shadow-black/30 backdrop-blur">
            <img
              :src="founderPortraitUrl"
              alt="Portrait de Ibrahima Dia, fondateur de Velox Energies"
              class="aspect-square w-full rounded-[1.5rem] object-cover"
            />
          </div>
        </div>
      </div>
      
      <!-- Abstract Background Pattern -->
      <div class="absolute inset-0 z-0 opacity-20">
        <svg class="h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
          <defs>
            <radialGradient id="grad1" cx="50%" cy="50%" r="50%" fx="50%" fy="50%">
              <stop offset="0%" style="stop-color:rgb(var(--color-brand-500));stop-opacity:0.3" />
              <stop offset="100%" style="stop-color:rgb(15,23,42);stop-opacity:0" />
            </radialGradient>
          </defs>
          <rect width="100" height="100" fill="url(#grad1)" />
        </svg>
      </div>
    </section>

    <!-- ── Main Content ────────────────────────────────────────────── -->
    <div class="mx-auto max-w-5xl px-4 sm:px-6">
      
      <!-- Introduction Card -->
      <div class="mb-16 rounded-3xl border border-slate-200 bg-white p-8 shadow-card sm:p-10">
        <div class="flex flex-col items-start gap-8 lg:flex-row lg:items-center">
          <div class="flex-1 space-y-6">
            <h2 class="font-display text-2xl font-bold text-slate-900 sm:text-3xl">
              Un parcours d'excellence au service de la transition énergétique
            </h2>
            <p class="text-lg leading-relaxed text-slate-600">
              Ibrahima Dia est particulièrement connu pour avoir su lier l'expertise technique des hydrocarbures à l'innovation dans les énergies renouvelables. 
              Voici un aperçu de son parcours et de sa contribution au secteur.
            </p>
          </div>
          <div class="hidden h-40 w-1 bg-brand-100 lg:block"></div>
          <div class="flex-1">
             <div class="flex items-center gap-4 rounded-2xl bg-brand-50 p-6">
               <div class="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-500 text-white">
                 <GraduationCapIcon class="h-6 w-6" />
               </div>
               <div>
                 <h3 class="font-bold text-slate-900">Formation & Profil</h3>
                 <p class="text-sm text-slate-600">Ingénieur diplômé de l'École Polytechnique de Thiès</p>
               </div>
             </div>
          </div>
        </div>
      </div>

      <!-- Timeline Sections -->
      <div class="space-y-12">
        
        <!-- 1. Formation -->
        <section class="grid gap-10 lg:grid-cols-[1fr_2fr]">
          <div class="flex flex-col gap-3">
            <div class="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
              <BookOpenIcon class="h-5 w-5" />
            </div>
            <h3 class="font-display text-xl font-extrabold text-slate-900">Formation et Profil Technique</h3>
          </div>
          <div class="prose prose-slate max-w-none">
            <p class="text-base leading-relaxed text-slate-600">
              Ingénieur diplômé de l'École Polytechnique de Thiès, il appartient à cette génération de cadres techniques sénégalais ayant acquis une double compétence : 
              une rigueur d'ingénierie "classique" et une vision stratégique du développement industriel.
            </p>
          </div>
        </section>

        <div class="h-px bg-slate-200"></div>

        <!-- 2. Pionnier du Solaire -->
        <section class="grid gap-10 lg:grid-cols-[1fr_2fr]">
          <div class="flex flex-col gap-3">
            <div class="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <SunIcon class="h-5 w-5" />
            </div>
            <h3 class="font-display text-xl font-extrabold text-slate-900">Pionnier du Solaire (1994 - 1997)</h3>
          </div>
          <div class="space-y-6">
            <p class="text-base leading-relaxed text-slate-600">
              Bien avant que le solaire ne devienne une tendance mondiale, Ibrahima Dia s'est illustré par des projets à fort impact social et technique dans des zones difficiles d'accès :
            </p>
            <ul class="grid gap-4 sm:grid-cols-2">
              <li class="rounded-2xl border border-slate-100 bg-slate-50 p-5">
                <h4 class="mb-2 font-bold text-slate-900">Dessalement solaire dans le Saloum</h4>
                <p class="text-sm text-slate-500">
                  Entre 1994 et 1997, il a piloté des projets de dessalement d'eau dans les îles du Sine-Saloum, traitant déjà de la problématique de l'accès à l'eau potable via l'énergie propre.
                </p>
              </li>
              <li class="rounded-2xl border border-slate-100 bg-slate-50 p-5">
                <h4 class="mb-2 font-bold text-slate-900">Expertise en milieu rural</h4>
                <p class="text-sm text-slate-500">
                  Ce passage par le solaire thermique et photovoltaïque a forgé sa compréhension des besoins en électrification rurale, un domaine où il continue d'apporter son expertise aujourd'hui.
                </p>
              </li>
            </ul>
          </div>
        </section>

        <div class="h-px bg-slate-200"></div>

        <!-- 3. Hydrocarbures -->
        <section class="grid gap-10 lg:grid-cols-[1fr_2fr]">
          <div class="flex flex-col gap-3">
            <div class="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <DropletsIcon class="h-5 w-5" />
            </div>
            <h3 class="font-display text-xl font-extrabold text-slate-900">Carrière dans les Hydrocarbures</h3>
          </div>
          <div class="prose prose-slate max-w-none">
            <p class="text-base leading-relaxed text-slate-600">
              Après ses premières armes dans le renouvelable, il a réalisé une carrière de haut niveau dans le secteur pétrolier et du gaz. 
              Cette phase lui a permis de maîtriser les rouages de la logistique énergétique, de la distribution des produits pétroliers 
              et de la gestion de grands projets industriels au Sénégal et dans la sous-région.
            </p>
          </div>
        </section>

        <div class="h-px bg-slate-200"></div>

        <!-- 4. Velox Énergies SA -->
        <section class="grid gap-10 lg:grid-cols-[1fr_2fr]">
          <div class="flex flex-col gap-3">
            <div class="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-600 text-white shadow-brand">
              <ZapIcon class="h-5 w-5" />
            </div>
            <h3 class="font-display text-xl font-extrabold text-slate-900">Fondateur de Velox Énergies SA</h3>
          </div>
          <div class="space-y-6">
            <p class="text-base leading-relaxed text-slate-600">
              En fondant Velox Énergies SA, Ibrahima Dia a opéré une synthèse de son parcours. L'entreprise se positionne aujourd'hui comme un acteur majeur qui combine :
            </p>
            <div class="grid gap-4 sm:grid-cols-3">
              <div class="rounded-2xl border border-brand-100 bg-white p-5 shadow-sm transition hover:shadow-md">
                <FuelIcon class="mb-3 h-6 w-6 text-brand-600" />
                <h4 class="font-bold text-slate-900">Hydrocarbures</h4>
                <p class="mt-2 text-xs text-slate-500">Distribution de produits pétroliers capitalisant sur son expérience.</p>
              </div>
              <div class="rounded-2xl border border-brand-100 bg-white p-5 shadow-sm transition hover:shadow-md">
                <SunIcon class="mb-3 h-6 w-6 text-brand-600" />
                <h4 class="font-bold text-slate-900">Solutions Solaires</h4>
                <p class="mt-2 text-xs text-slate-500">Kits solaires et solutions de pompage/dessalement.</p>
              </div>
              <div class="rounded-2xl border border-brand-100 bg-white p-5 shadow-sm transition hover:shadow-md">
                <MapPinIcon class="mb-3 h-6 w-6 text-brand-600" />
                <h4 class="font-bold text-slate-900">Développement Local</h4>
                <p class="mt-2 text-xs text-slate-500">Réduire la fracture énergétique dans les zones comme Passy et Fatick.</p>
              </div>
            </div>
          </div>
        </section>

      </div>

      <!-- Conclusion / Summary -->
      <div class="mt-20 rounded-4xl bg-brand-600 p-8 text-white shadow-brand sm:p-12">
        <div class="mx-auto max-w-3xl text-center">
          <QuoteIcon class="mx-auto mb-6 h-10 w-10 opacity-30" />
          <p class="text-xl font-medium leading-relaxed sm:text-2xl">
            "Ibrahima Dia incarne la transition énergétique au Sénégal : un expert des énergies fossiles qui utilise son savoir-faire pour structurer et professionnaliser le déploiement du solaire à grande échelle."
          </p>
          <div class="mt-8 h-1 w-20 bg-white/20 mx-auto rounded-full"></div>
        </div>
      </div>

    </div>
  </div>
</template>

<script setup lang="ts">
import { 
  GraduationCapIcon, 
  BookOpenIcon, 
  SunIcon, 
  DropletsIcon, 
  ZapIcon, 
  FuelIcon, 
  MapPinIcon,
  QuoteIcon
} from 'lucide-vue-next';

const founderPortraitUrl =
  'https://res.cloudinary.com/dcvplhk66/image/upload/v1777975735/solar-marketplace/logos/ibrahima-dia.jpg';
</script>

<style scoped>
.rounded-4xl {
  border-radius: 2.5rem;
}
.shadow-soft {
  box-shadow: 0 20px 50px -12px rgba(0, 0, 0, 0.15);
}
.shadow-brand {
  box-shadow: 0 10px 30px -10px rgba(var(--color-brand-600), 0.5);
}
</style>
