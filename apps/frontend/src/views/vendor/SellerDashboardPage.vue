<template>
  <div class="mx-auto max-w-6xl">
    <!-- Header -->
    <header class="flex flex-col gap-6 mb-10 md:flex-row md:items-end md:justify-between">
      <div>
        <div class="flex items-center gap-2 text-brand-600 mb-2">
           <StoreIcon class="h-4 w-4" />
           <p class="text-[10px] uppercase font-bold tracking-[0.3em]">Espace Vendeur</p>
        </div>
        <h1 class="font-display text-4xl font-extrabold text-slate-900">Ma Boutique Solaire</h1>
      </div>
      <button 
        class="flex items-center justify-center gap-2 rounded-2xl bg-slate-900 px-6 py-3.5 text-sm font-bold text-white transition hover:bg-slate-800 shadow-lg shadow-slate-100" 
        @click="showForm = !showForm"
      >
        <PlusIcon v-if="!showForm" class="h-5 w-5" />
        <XIcon v-else class="h-5 w-5" />
        {{ showForm ? 'Annuler' : 'Vendre un produit' }}
      </button>
    </header>

    <!-- Stats Row -->
    <div class="grid gap-6 md:grid-cols-3 mb-10">
      <div v-for="stat in statCards" :key="stat.label" class="rounded-3xl border border-slate-200 bg-white p-6 transition hover:shadow-md">
        <div class="flex items-center gap-3 mb-4">
          <div class="flex h-10 w-10 items-center justify-center rounded-xl" :class="stat.bgColor + ' ' + stat.color">
            <component :is="stat.icon" class="h-5 w-5" />
          </div>
          <p class="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{{ stat.label }}</p>
        </div>
        <p class="text-3xl font-extrabold text-slate-900">{{ stat.value }}</p>
      </div>
    </div>

    <!-- Product Form -->
    <Transition name="dropdown">
      <section v-if="showForm" class="mb-10 rounded-3xl border border-brand-200 bg-white p-8 shadow-xl shadow-brand-50/50">
        <div class="flex items-center gap-2 mb-8">
           <div class="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-50">
              <PlusIcon class="h-4 w-4 text-brand-600" />
           </div>
           <h2 class="text-xl font-bold text-slate-900">Mettre en vente un nouveau produit</h2>
        </div>

        <form @submit.prevent="submitProduct" class="grid gap-6 md:grid-cols-2">
          <div class="md:col-span-2 space-y-1.5">
            <label class="text-xs font-bold text-slate-500 uppercase">Nom de l'article</label>
            <input v-model="form.name" type="text" placeholder="ex: Panneau Solaire Mono 450W" 
                   class="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-brand-500 focus:bg-white transition" required />
          </div>

          <div class="md:col-span-2 space-y-1.5">
            <label class="text-xs font-bold text-slate-500 uppercase">Description technique</label>
            <textarea v-model="form.description" rows="3" placeholder="Caractéristiques, avantages..." 
                      class="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-brand-500 focus:bg-white transition resize-none" required></textarea>
          </div>

          <div class="space-y-1.5">
            <label class="text-xs font-bold text-slate-500 uppercase">Catégorie</label>
            <select v-model="form.category" class="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-brand-500 focus:bg-white transition appearance-none">
              <option value="panel">☀️ Panneaux</option>
              <option value="battery">🔋 Batteries</option>
              <option value="inverter">⚡ Onduleurs</option>
              <option value="kit">🏠 Kits Complet</option>
            </select>
          </div>

          <div class="space-y-1.5">
            <label class="text-xs font-bold text-slate-500 uppercase">Puissance (Watts)</label>
            <div class="relative">
              <ZapIcon class="absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-300" />
              <input v-model.number="form.wattage" type="number" 
                     class="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-brand-500 focus:bg-white transition" />
            </div>
          </div>

          <div class="space-y-1.5">
            <label class="text-xs font-bold text-slate-500 uppercase">Prix unitaire (FCFA)</label>
            <div class="relative">
              <BanknoteIcon class="absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-300" />
              <input v-model.number="form.price" type="number" 
                     class="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-brand-500 focus:bg-white transition" required />
            </div>
          </div>

          <div class="space-y-1.5">
            <label class="text-xs font-bold text-slate-500 uppercase">Unités en stock</label>
            <div class="relative">
              <BoxIcon class="absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-300" />
              <input v-model.number="form.stock" type="number" 
                     class="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-brand-500 focus:bg-white transition" required />
            </div>
          </div>

          <!-- Image Upload -->
          <div class="md:col-span-2 space-y-1.5">
            <label class="text-xs font-bold text-slate-500 uppercase">Photo du produit</label>
            <div class="relative flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50 py-10 transition hover:border-brand-300 hover:bg-white">
              <template v-if="!uploading && !form.imageUrl">
                <UploadCloudIcon class="h-10 w-10 text-slate-300 mb-2" />
                <p class="text-xs font-bold text-slate-500">Cliquez pour uploader une image</p>
                <p class="text-[10px] text-slate-400 mt-1">PNG, JPG jusqu'à 5MB</p>
                <input type="file" accept="image/*" @change="onFileChange" class="absolute inset-0 cursor-pointer opacity-0" />
              </template>
              <template v-else-if="uploading">
                <Loader2Icon class="h-10 w-10 animate-spin text-brand-500" />
                <p class="text-xs font-bold text-brand-600 mt-2">Hébergement en cours...</p>
              </template>
              <template v-else-if="form.imageUrl">
                <img :src="form.imageUrl" class="h-32 w-32 rounded-xl object-cover shadow-md mb-4" />
                <button type="button" @click="form.imageUrl = ''" class="text-xs font-bold text-rose-500 hover:underline flex items-center gap-1">
                   <Trash2Icon class="h-3.5 w-3.5" /> Changer l'image
                </button>
              </template>
            </div>
          </div>

          <button 
            type="submit" 
            :disabled="submitting || uploading || !form.imageUrl"
            class="md:col-span-2 flex items-center justify-center gap-2 rounded-2xl bg-brand-600 py-4 text-sm font-bold text-white transition hover:bg-brand-700 disabled:opacity-50"
          >
            <Loader2Icon v-if="submitting" class="h-5 w-5 animate-spin" />
            <CheckCircleIcon v-else class="h-5 w-5" />
            {{ submitting ? 'Envoi en cours...' : 'Confirmer la mise en vente' }}
          </button>
        </form>
      </section>
    </Transition>

    <!-- Table Section -->
    <section class="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
      <div class="flex items-center justify-between mb-8">
        <div class="flex items-center gap-2">
           <ListIcon class="h-5 w-5 text-slate-400" />
           <h2 class="text-xl font-bold text-slate-900">Votre Inventaire</h2>
        </div>
      </div>

      <div class="overflow-hidden rounded-2xl border border-slate-100">
        <table class="w-full text-left text-sm">
          <thead class="bg-slate-50 text-[10px] font-bold uppercase tracking-wider text-slate-500">
            <tr>
              <th class="px-6 py-4">Article</th>
              <th class="px-6 py-4">Catégorie</th>
              <th class="px-6 py-4">Stock</th>
              <th class="px-6 py-4 text-right">Prix</th>
              <th class="px-6 py-4 text-center">Status</th>
              <th class="px-6 py-4"></th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100 italic font-medium">
            <tr v-for="product in products" :key="product.id" class="group hover:bg-brand-50/10 transition">
              <td class="px-6 py-5">
                <div class="flex items-center gap-3">
                   <img :src="product.imageUrl" class="h-10 w-10 shrink-0 rounded-lg object-cover" @error="(e) => (e.target as any).src = featuredProducts[0].image" />
                   <span class="text-slate-900 font-bold not-italic truncate max-w-[180px]">{{ product.name }}</span>
                </div>
              </td>
              <td class="px-6 py-5 uppercase font-bold text-[10px] text-slate-500">{{ product.category }}</td>
              <td class="px-6 py-5">
                <div class="flex items-center gap-2">
                   <div class="h-1.5 w-1.5 rounded-full" :class="product.stock <= 10 ? 'bg-rose-500 animate-pulse' : 'bg-emerald-500'"></div>
                   <span :class="product.stock <= 10 ? 'text-rose-600 font-bold' : 'text-slate-600'">{{ product.stock }}</span>
                </div>
              </td>
              <td class="px-6 py-5 text-right font-bold text-slate-900">{{ formatPrice(product.price) }}</td>
              <td class="px-6 py-5 text-center">
                 <span v-if="product.isApproved" class="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-100 uppercase tracking-widest">En ligne</span>
                 <span v-else class="text-[10px] font-bold text-amber-600 bg-amber-50 px-2.5 py-1 rounded-full border border-amber-100 uppercase tracking-widest">Modération</span>
              </td>
              <td class="px-6 py-5 text-right">
                 <button class="text-slate-300 hover:text-rose-500 transition"><Trash2Icon class="h-4 w-4" /></button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue';
import { 
  PlusIcon, XIcon, TrendingUpIcon, PackageIcon, AlertTriangleIcon, 
  StoreIcon, ZapIcon, BanknoteIcon, BoxIcon, Loader2Icon, CheckCircleIcon,
  UploadCloudIcon, Trash2Icon, ListIcon
} from 'lucide-vue-next';
import { featuredProducts } from '../../data/mock';
import { createProduct, fetchMyProducts } from '../../services/products';
import { uploadImage } from '../../lib/cloudinary';

const showForm = ref(false);
const submitting = ref(false);
const uploading = ref(false);
const products = ref<any[]>([]);

const form = reactive({
  name: '',
  description: '',
  category: 'panel' as any,
  wattage: 450,
  price: 150000,
  stock: 20,
  imageUrl: '',
});

const formatPrice = (v: any) => new Intl.NumberFormat('fr-FR').format(v) + ' FCFA';

const statCards = computed(() => [
  { label: 'Chiffre d\'Affaires', value: formatPrice(products.value.reduce((s,p) => s + (p.price * 2), 0)), icon: TrendingUpIcon, color: 'text-orange-600', bgColor: 'bg-orange-50' },
  { label: 'Articles en vente', value: String(products.value.length), icon: PackageIcon, color: 'text-blue-600', bgColor: 'bg-blue-50' },
  { label: 'Alertes Stocks', value: String(products.value.filter(p => p.stock <= 10).length), icon: AlertTriangleIcon, color: 'text-rose-600', bgColor: 'bg-rose-50' },
]);

const onFileChange = async (e: Event) => {
  const file = (e.target as HTMLInputElement).files?.[0];
  if (!file) return;
  uploading.value = true;
  try {
    form.imageUrl = await uploadImage(file);
  } catch {
    alert("Erreur d'upload");
  } finally {
    uploading.value = false;
  }
};

const loadProducts = async () => {
  try {
    const list = await fetchMyProducts();
    products.value = (list?.data ?? list ?? []).map((p: any) => ({
      ...p,
      price: Number(p.price),
      stock: Number(p.stock)
    }));
  } catch {
    products.value = [];
  }
};

const submitProduct = async () => {
  submitting.value = true;
  try {
    const created = await createProduct({
      ...form,
      specs: [],
    });
    products.value.unshift({ ...created, price: Number(created.price), stock: Number(created.stock) });
    showForm.value = false;
    Object.assign(form, { name: '', description: '', category: 'panel', wattage: 450, price: 150000, stock: 20, imageUrl: '' });
  } finally {
    submitting.value = false;
  }
};

onMounted(() => {
  void loadProducts();
});
</script>
