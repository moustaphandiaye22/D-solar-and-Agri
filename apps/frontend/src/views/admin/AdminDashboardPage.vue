<template>
  <div class="mx-auto max-w-6xl">
    <AdminNav />

    <!-- Header -->
    <header class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-10">
      <div>
        <div class="flex items-center gap-2 text-slate-500 mb-2">
           <ShieldIcon class="h-4 w-4" />
           <p class="text-[10px] uppercase font-bold tracking-[0.3em]">Console d'administration</p>
        </div>
        <h1 class="font-display text-3xl sm:text-4xl font-extrabold text-slate-900">Gestion de l'Inventaire</h1>
      </div>
    </header>

    <!-- Admin Stats Grid -->
    <div class="grid gap-6 md:grid-cols-2 xl:grid-cols-3 mb-10">
      <div v-for="stat in statCards" :key="stat.label" class="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition hover:shadow-md">
        <div class="flex items-center gap-3 mb-4">
          <div class="flex h-10 w-10 items-center justify-center rounded-xl transition group-hover:scale-110" :class="stat.bgColor + ' ' + stat.color">
            <component :is="stat.icon" class="h-5 w-5" />
          </div>
          <p class="text-[10px] font-bold uppercase tracking-wider text-slate-400">{{ stat.label }}</p>
        </div>
        <p class="text-3xl font-extrabold text-slate-900">{{ stat.value }}</p>
      </div>
    </div>

    <section class="mb-10 rounded-3xl border border-slate-200 bg-white p-8">
      <div class="flex items-center justify-between gap-4">
        <div>
          <p class="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">Stock</p>
          <h2 class="mt-2 text-xl font-bold text-slate-900">Alertes de stock faible</h2>
        </div>
      </div>
      <div class="mt-6 grid gap-3 md:grid-cols-2">
        <div v-for="alert in lowStockAlerts" :key="alert.id" class="rounded-2xl border px-4 py-4" :class="alert.level === 'critical' ? 'border-rose-200 bg-rose-50' : 'border-amber-200 bg-amber-50'">
          <p class="text-sm font-bold text-slate-900">{{ alert.name }}</p>
          <p class="mt-1 text-xs font-medium" :class="alert.level === 'critical' ? 'text-rose-700' : 'text-amber-700'">
            {{ alert.stock }} unité(s) restante(s)
          </p>
        </div>
        <p v-if="!lowStockAlerts.length" class="text-sm text-slate-400">Aucune alerte de stock faible.</p>
      </div>
    </section>

    <section class="mb-6 rounded-3xl border border-slate-200 bg-white p-3">
      <div class="grid gap-2 sm:grid-cols-2">
        <button
          type="button"
          @click="activeInventoryTab = 'products'"
          class="flex items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-black transition"
          :class="activeInventoryTab === 'products' ? 'bg-brand-600 text-white shadow-lg shadow-brand-100' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'"
        >
          <BoxIcon class="h-4 w-4" />
          Liste des produits
        </button>
        <button
          type="button"
          @click="activeInventoryTab = 'categories'"
          class="flex items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-black transition"
          :class="activeInventoryTab === 'categories' ? 'bg-brand-600 text-white shadow-lg shadow-brand-100' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'"
        >
          <TagsIcon class="h-4 w-4" />
          Liste des categories
        </button>
      </div>
    </section>

    <section v-if="activeInventoryTab === 'categories'" class="mb-10 rounded-3xl border border-slate-200 bg-white p-8">
      <div class="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <p class="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">Catégories</p>
          <h2 class="mt-2 text-xl font-bold text-slate-900">Gestion des catégories</h2>
          <p class="mt-1 max-w-2xl text-sm text-slate-500">
            Ajoutez une nouvelle catégorie pour qu’elle soit disponible immédiatement dans l’admin et dans les filtres du catalogue.
          </p>
        </div>
        <form class="flex w-full max-w-xl flex-col gap-3 sm:flex-row" @submit.prevent="handleAddCategory">
          <input
            v-model.trim="newCategory"
            type="text"
            placeholder="Ex: Pompe solaire"
            class="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm focus:border-brand-500 outline-none transition"
          />
          <button
            type="submit"
            :disabled="addingCategory"
            class="rounded-xl bg-slate-900 px-5 py-3 text-sm font-bold text-white transition hover:bg-slate-800 disabled:opacity-50"
          >
            {{ addingCategory ? 'Ajout...' : 'Ajouter' }}
          </button>
        </form>
      </div>

      <div class="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p class="text-xs font-bold text-slate-400">
          {{ filteredCategories.length }} categorie(s) affichee(s) sur {{ availableCategories.length }}
        </p>
        <div class="relative w-full sm:w-72">
          <SearchIcon class="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            v-model.trim="categorySearchQuery"
            type="text"
            placeholder="Rechercher une categorie..."
            class="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-xs outline-none transition focus:border-brand-500"
          />
        </div>
      </div>

      <div class="mt-4 max-h-[26rem] overflow-auto rounded-2xl border border-slate-100">
        <table v-if="filteredCategories.length" class="w-full text-left">
          <thead>
            <tr class="sticky top-0 z-10 border-b border-slate-100 bg-white text-[10px] font-black uppercase tracking-widest text-slate-400">
              <th class="px-4 py-4">Nom</th>
              <th class="px-4 py-4">Produits affiches</th>
              <th class="px-4 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-50">
            <tr v-for="category in filteredCategories" :key="category" class="hover:bg-slate-50/70">
              <td class="px-4 py-4">
                <input
                  v-if="editingCategory === category"
                  v-model.trim="editCategoryName"
                  type="text"
                  class="w-full max-w-xs rounded-xl border border-slate-200 px-3 py-2 text-sm font-bold text-slate-800 outline-none transition focus:border-brand-500"
                  @keyup.enter="handleUpdateCategory(category)"
                  @keyup.esc="cancelEditCategory"
                />
                <div v-else>
                  <p class="text-sm font-bold text-slate-900">{{ formatCategoryLabel(category) }}</p>
                  <p class="mt-1 text-xs text-slate-400">{{ category }}</p>
                </div>
              </td>
              <td class="py-4 text-sm font-bold text-slate-600 tabular-nums">
                {{ getCategoryProductCount(category) }}
              </td>
              <td class="px-4 py-4">
                <div class="flex items-center justify-end gap-2">
                  <template v-if="editingCategory === category">
                    <button
                      type="button"
                      :disabled="savingCategory"
                      @click="handleUpdateCategory(category)"
                      class="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 transition hover:bg-emerald-100 disabled:opacity-50"
                      title="Enregistrer"
                    >
                      <CheckIcon class="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      @click="cancelEditCategory"
                      class="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-500 transition hover:bg-slate-200"
                      title="Annuler"
                    >
                      <XIcon class="h-4 w-4" />
                    </button>
                  </template>
                  <template v-else>
                    <button
                      type="button"
                      @click="startEditCategory(category)"
                      class="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-500 transition hover:bg-brand-50 hover:text-brand-600"
                      title="Modifier"
                    >
                      <PencilIcon class="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      :disabled="deletingCategory === category"
                      @click="confirmDeleteCategory(category)"
                      class="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-500 transition hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50"
                      title="Supprimer"
                    >
                      <Trash2Icon class="h-4 w-4" />
                    </button>
                  </template>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
        <p v-else class="text-sm text-slate-400">Aucune categorie disponible.</p>
      </div>

      <div class="hidden">
        <span
          v-for="category in availableCategories"
          :key="category"
          class="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-600"
        >
          {{ formatCategoryLabel(category) }}
        </span>
        <p v-if="!availableCategories.length" class="text-sm text-slate-400">Aucune catégorie disponible.</p>
      </div>
    </section>

    <!-- Products Management Section -->
    <section v-if="activeInventoryTab === 'products'" class="rounded-3xl border border-slate-200 bg-white p-8">
      <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-8">
         <div class="flex items-center gap-2">
            <BoxIcon class="h-5 w-5 text-slate-400" />
            <h2 class="text-xl font-bold text-slate-900">Liste des produits</h2>
         </div>
         <div class="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center">
         <div class="relative w-full sm:w-64">
            <SearchIcon class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              v-model="searchQuery"
              type="text"
              placeholder="Rechercher..."
              class="w-full rounded-xl border border-slate-200 pl-10 pr-4 py-2 text-xs focus:border-brand-500 outline-none"
              @input="handleAdminProductSearch"
            />
         </div>
         </div>
      </div>

      <nav class="mb-6 flex gap-2 overflow-x-auto pb-2" aria-label="Familles de produits">
        <button
          v-for="section in productFamilySections"
          :key="section.value"
          type="button"
          :aria-pressed="selectedProductFamily === section.value"
          @click="selectProductFamily(section.value)"
          class="shrink-0 rounded-full border px-4 py-2.5 text-sm font-bold transition"
          :class="selectedProductFamily === section.value
            ? 'border-brand-600 bg-brand-600 text-white shadow-sm'
            : 'border-slate-200 bg-white text-slate-600 hover:border-brand-200 hover:text-brand-700'"
        >
          {{ section.label }}
        </button>
      </nav>

      <div class="overflow-x-auto">
        <table class="w-full text-left">
          <thead>
            <tr class="border-b border-slate-100 text-[10px] font-black uppercase tracking-widest text-slate-400">
              <th class="pb-4 pl-4">Produit</th>
              <th class="pb-4">Catégorie</th>
              <th class="pb-4">Prix</th>
              <th class="pb-4">Stock</th>
              <th class="pb-4 text-right pr-4">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-50">
            <tr v-for="product in products" :key="product.id" class="group hover:bg-slate-50/50 transition">
              <td class="py-4 pl-4">
                <div class="flex items-center gap-3">
                  <div class="h-10 w-10 rounded-lg bg-slate-100 overflow-hidden flex items-center justify-center border border-slate-200">
                    <img v-if="product.image" :src="product.image" class="h-full w-full object-cover" />
                    <BoxIcon v-else class="h-5 w-5 text-slate-300" />
                  </div>
                  <span class="text-sm font-bold text-slate-900">{{ product.name }}</span>
                </div>
              </td>
              <td class="py-4">
                <span class="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-bold text-slate-600 uppercase">{{ product.category }}</span>
              </td>
              <td class="py-4 text-sm font-bold text-slate-700 tabular-nums">
                {{ formatPrice(product.price) }}
              </td>
              <td class="py-4">
                <div class="flex items-center gap-2">
                  <div class="h-1.5 w-1.5 rounded-full" :class="product.stock > 0 ? 'bg-emerald-500' : 'bg-rose-500'"></div>
                  <span class="text-xs font-bold" :class="product.stock > 0 ? 'text-slate-600' : 'text-rose-600'">{{ product.stock }} unités</span>
                </div>
              </td>
              <td class="py-4 text-right pr-4">
                <div class="flex items-center justify-end gap-2">
                   <button @click="openEditModal(product)" class="h-8 w-8 flex items-center justify-center rounded-lg bg-slate-100 text-slate-500 hover:bg-brand-50 hover:text-brand-600 transition">
                      <PencilIcon class="h-4 w-4" />
                   </button>
                   <button @click="confirmDelete(product.id)" class="h-8 w-8 flex items-center justify-center rounded-lg bg-slate-100 text-slate-500 hover:bg-rose-50 hover:text-rose-600 transition">
                      <Trash2Icon class="h-4 w-4" />
                   </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>

        <div v-if="!products.length" class="py-20 text-center">
           <PackageOpenIcon class="h-12 w-12 text-slate-200 mx-auto mb-4" />
           <p class="text-sm font-medium text-slate-400 italic">Aucun produit trouvé.</p>
        </div>
      </div>

      <!-- Pagination -->
      <div v-if="adminMeta.totalPages > 1" class="mt-8 flex items-center justify-between flex-wrap gap-4">
        <p class="text-xs text-slate-400 font-medium">
          Page {{ adminCurrentPage }} sur {{ adminMeta.totalPages }} · {{ adminMeta.total }} produits
        </p>
        <div class="flex items-center gap-2">
          <button
            @click="adminGoToPage(adminCurrentPage - 1)"
            :disabled="adminCurrentPage <= 1"
            class="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-400 hover:border-brand-300 hover:text-brand-600 disabled:opacity-30 disabled:cursor-not-allowed transition"
          >
            <ChevronLeftIcon class="h-4 w-4" />
          </button>
          <span class="text-sm font-bold text-slate-600 px-2">{{ adminCurrentPage }}</span>
          <button
            @click="adminGoToPage(adminCurrentPage + 1)"
            :disabled="adminCurrentPage >= adminMeta.totalPages"
            class="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-400 hover:border-brand-300 hover:text-brand-600 disabled:opacity-30 disabled:cursor-not-allowed transition"
          >
            <ChevronRightIcon class="h-4 w-4" />
          </button>
        </div>
      </div>
    </section>

    <!-- Product editing modal -->
    <Transition name="fade">
      <div v-if="showModal" class="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
        <div class="w-full max-w-2xl rounded-3xl bg-white p-8 shadow-2xl overflow-y-auto max-h-[90vh]">
          <div class="flex items-center justify-between mb-8">
            <h2 class="text-2xl font-bold text-slate-900">Modifier le produit</h2>
            <button @click="showModal = false" class="text-slate-400 hover:text-slate-600">
              <XIcon class="h-6 w-6" />
            </button>
          </div>

          <form @submit.prevent="handleSubmit" class="space-y-6">
            <div class="grid gap-6 md:grid-cols-2">
              <div class="md:col-span-2">
                <label class="block text-sm font-bold text-slate-700 mb-2">Nom du produit</label>
                <input v-model="form.name" type="text" required class="w-full rounded-xl border border-slate-200 px-4 py-3 focus:border-brand-500 outline-none transition" placeholder="ex: Panneau Solaire 400W" />
              </div>
              
              <div class="md:col-span-2">
                <label class="block text-sm font-bold text-slate-700 mb-2">Description</label>
                <textarea v-model="form.description" required rows="3" class="w-full rounded-xl border border-slate-200 px-4 py-3 focus:border-brand-500 outline-none transition" placeholder="Détails techniques, avantages..."></textarea>
              </div>

              <div>
                <label class="block text-sm font-bold text-slate-700 mb-2">Catégorie</label>
                <select v-model="form.category" class="w-full rounded-xl border border-slate-200 px-4 py-3 focus:border-brand-500 outline-none transition">
                  <option v-for="category in availableCategories" :key="category" :value="category">
                    {{ formatCategoryLabel(category) }}
                  </option>
                </select>
              </div>

              <div>
                <label class="block text-sm font-bold text-slate-700 mb-2">Prix (FCFA)</label>
                <input v-model.number="form.price" type="number" required class="w-full rounded-xl border border-slate-200 px-4 py-3 focus:border-brand-500 outline-none transition" />
              </div>

              <div>
                <label class="block text-sm font-bold text-slate-700 mb-2">Puissance (Watts)</label>
                <input v-model.number="form.wattage" type="number" required class="w-full rounded-xl border border-slate-200 px-4 py-3 focus:border-brand-500 outline-none transition" />
              </div>

              <div>
                <label class="block text-sm font-bold text-slate-700 mb-2">Stock disponible</label>
                <input v-model.number="form.stock" type="number" required class="w-full rounded-xl border border-slate-200 px-4 py-3 focus:border-brand-500 outline-none transition" />
              </div>

              <div class="md:col-span-2">
                <label class="block text-sm font-bold text-slate-700 mb-2">Image du produit</label>

                <!-- Preview -->
                <div v-if="form.imageUrl" class="mb-3 relative h-40 w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                  <img :src="form.imageUrl" alt="Aperçu" class="h-full w-full object-cover" />
                  <button
                    type="button"
                    @click="form.imageUrl = ''"
                    class="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-slate-600 shadow hover:text-rose-600"
                  >
                    <XIcon class="h-4 w-4" />
                  </button>
                </div>

                <!-- Upload zone -->
                <label
                  v-else
                  class="flex cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 p-8 text-center transition hover:border-brand-300 hover:bg-brand-50"
                  :class="{ 'opacity-60 cursor-not-allowed': uploadingImage }"
                >
                  <input
                    type="file"
                    accept="image/*"
                    class="hidden"
                    :disabled="uploadingImage"
                    @change="handleImageUpload"
                  />
                  <template v-if="uploadingImage">
                    <Loader2Icon class="h-8 w-8 animate-spin text-brand-500" />
                    <p class="text-sm font-bold text-brand-600">Upload en cours…</p>
                  </template>
                  <template v-else>
                    <UploadCloudIcon class="h-8 w-8 text-slate-400" />
                    <div>
                      <p class="text-sm font-bold text-slate-700">Cliquez pour uploader une image</p>
                      <p class="mt-1 text-xs text-slate-400">PNG, JPG, WebP — max 5 Mo</p>
                    </div>
                  </template>
                </label>
                <p v-if="uploadError" class="mt-2 text-xs font-bold text-rose-600">{{ uploadError }}</p>
              </div>

              <!-- PDF Upload -->
              <div class="md:col-span-2">
                <label class="block text-sm font-bold text-slate-700 mb-2">Fiche technique (PDF)</label>
                
                <div v-if="form.pdfUrl" class="flex items-center gap-3 rounded-xl border border-brand-200 bg-brand-50 p-4">
                  <FileTextIcon class="h-6 w-6 text-brand-600" />
                  <div class="flex-1 overflow-hidden">
                    <p class="text-xs font-bold text-brand-900 truncate">{{ form.pdfUrl.split('/').pop() }}</p>
                    <a :href="form.pdfUrl" target="_blank" class="text-[10px] text-brand-600 hover:underline">Voir le document</a>
                  </div>
                  <button
                    type="button"
                    @click="form.pdfUrl = ''"
                    class="h-7 w-7 flex items-center justify-center rounded-full hover:bg-brand-100 text-slate-400 hover:text-rose-600 transition"
                  >
                    <XIcon class="h-4 w-4" />
                  </button>
                </div>

                <label
                  v-else
                  class="flex cursor-pointer items-center justify-center gap-3 rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 p-5 text-center transition hover:border-brand-300 hover:bg-brand-50"
                  :class="{ 'opacity-60 cursor-not-allowed': uploadingPdf }"
                >
                  <input
                    type="file"
                    accept=".pdf"
                    class="hidden"
                    :disabled="uploadingPdf"
                    @change="handlePdfUpload"
                  />
                  <template v-if="uploadingPdf">
                    <Loader2Icon class="h-5 w-5 animate-spin text-brand-500" />
                    <p class="text-xs font-bold text-brand-600">Upload en cours…</p>
                  </template>
                  <template v-else>
                    <FileTextIcon class="h-5 w-5 text-slate-400" />
                    <p class="text-xs font-bold text-slate-700">Cliquez pour ajouter une fiche technique PDF</p>
                  </template>
                </label>
                <p v-if="pdfUploadError" class="mt-2 text-xs font-bold text-rose-600">{{ pdfUploadError }}</p>
              </div>
            </div>

            <div class="flex justify-end gap-3 pt-4">
              <button type="button" @click="showModal = false" class="rounded-xl px-6 py-3 font-bold text-slate-500 hover:bg-slate-50 transition">Annuler</button>
              <button type="submit" :disabled="submitting" class="rounded-xl bg-brand-600 px-8 py-3 font-bold text-white transition hover:bg-brand-700 shadow-lg shadow-brand-100 disabled:opacity-50">
                {{ submitting ? 'Enregistrement...' : 'Enregistrer les modifications' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Transition>

    <!-- Category Delete Confirmation Modal -->
    <Transition name="fade">
      <div v-if="categoryDeleteName" class="fixed inset-0 z-[70] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
        <div class="w-full max-w-sm rounded-3xl bg-white p-8 shadow-2xl">
          <div class="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 mx-auto">
            <TrashIcon class="h-7 w-7 text-rose-600" />
          </div>
          <h3 class="mb-2 text-center text-xl font-extrabold text-slate-900">Supprimer la categorie</h3>
          <p class="mb-8 text-center text-sm text-slate-500">
            Cette action supprimera la categorie {{ formatCategoryLabel(categoryDeleteName) }} si aucun produit ne l'utilise.
          </p>
          <div class="flex gap-3">
            <button @click="categoryDeleteName = null" class="flex-1 rounded-xl border border-slate-200 py-3 text-sm font-bold text-slate-600 hover:bg-slate-50">Annuler</button>
            <button
              @click="handleDeleteCategory"
              :disabled="deletingCategory === categoryDeleteName"
              class="flex-1 rounded-xl bg-rose-600 py-3 text-sm font-bold text-white transition hover:bg-rose-700 disabled:opacity-50"
            >
              Supprimer
            </button>
          </div>
        </div>
      </div>
    </Transition>

    <!-- Delete Confirmation Modal -->
    <Transition name="fade">
      <div v-if="deleteId" class="fixed inset-0 z-[70] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
        <div class="w-full max-w-sm rounded-3xl bg-white p-8 shadow-2xl">
          <div class="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 mx-auto">
            <TrashIcon class="h-7 w-7 text-rose-600" />
          </div>
          <h3 class="mb-2 text-center text-xl font-extrabold text-slate-900">Confirmer la suppression</h3>
          <p class="mb-8 text-center text-sm text-slate-500">Cette action supprimera définitivement le produit du catalogue.</p>
          <div class="flex gap-3">
            <button @click="deleteId = null" class="flex-1 rounded-xl border border-slate-200 py-3 text-sm font-bold text-slate-600 hover:bg-slate-50">Annuler</button>
            <button @click="handleDelete" class="flex-1 rounded-xl bg-rose-600 py-3 text-sm font-bold text-white hover:bg-rose-700 transition">Supprimer</button>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue';
import { 
  ShieldIcon, BoxIcon, UsersIcon, TrendingUpIcon, 
  XIcon, SearchIcon, PencilIcon,
  Trash2Icon, TrashIcon, Loader2Icon, UploadCloudIcon,
  PackageOpenIcon, ChevronLeftIcon, ChevronRightIcon,
  FileTextIcon, CheckIcon, TagsIcon
} from 'lucide-vue-next';
import AdminNav from '../../components/AdminNav.vue';
import { fetchAdminOrderSummary } from '../../services/orders';
import {
  fetchAdminProducts,
  fetchLowStockAlerts,
  updateProduct,
  deleteProduct,
  fetchProductCategories,
  createProductCategory,
  updateProductCategory,
  deleteProductCategory,
} from '../../services/products';
import { fetchUsers } from '../../services/users';
import { uploadFile, uploadImage } from '../../lib/cloudinary';
import { useToastStore } from '../../stores/toast';
import type { Product, ProductFamily, ProductPayload, ProductQueryParams } from '../../types/models';
import { extractApiErrorMessage } from '../../utils/api';
import { formatCurrency as formatPrice } from '../../utils/format';

// State
const stats = reactive({
  users: 0,
  productsCount: 0,
  revenue: 0,
});
const products = ref<Product[]>([]);
const lowStockAlerts = ref<Array<{ id: string; name: string; stock: number; level: string }>>([]);
const availableCategories = ref<string[]>([]);
const activeInventoryTab = ref<'products' | 'categories'>('products');
const selectedProductFamily = ref<ProductFamily | 'all'>('all');
const productFamilySections: Array<{ value: ProductFamily | 'all'; label: string }> = [
  { value: 'all', label: 'Tous les produits' },
  { value: 'solar', label: 'Solaire' },
  { value: 'agricultural', label: 'Agricole' },
  { value: 'plumbing', label: 'Plomberie' },
  { value: 'electricity', label: 'Électricité' },
];
const searchQuery = ref('');
const categorySearchQuery = ref('');
const loading = ref(false);
const showModal = ref(false);
const editingId = ref<string | null>(null);
const submitting = ref(false);
const uploadingImage = ref(false);
const uploadError = ref('');
const uploadingPdf = ref(false);
const pdfUploadError = ref('');
const deleteId = ref<string | null>(null);
const newCategory = ref('');
const addingCategory = ref(false);
const editingCategory = ref<string | null>(null);
const editCategoryName = ref('');
const savingCategory = ref(false);
const deletingCategory = ref<string | null>(null);
const categoryDeleteName = ref<string | null>(null);
const adminCurrentPage = ref(1);
const ADMIN_PAGE_SIZE = 10;
let adminSearchTimeout: ReturnType<typeof setTimeout> | undefined;
const adminMeta = ref({ total: 0, totalPages: 1 });
const toast = useToastStore();

const form = reactive<ProductPayload>({
  name: '',
  description: '',
  category: 'panel',
  price: 0,
  wattage: 0,
  stock: 0,
  imageUrl: '',
  pdfUrl: '',
});

// Computed
const statCards = computed(() => [
  { label: 'Utilisateurs', value: String(stats.users), icon: UsersIcon, bgColor: 'bg-blue-50', color: 'text-blue-600' },
  { label: 'Produits correspondants', value: String(stats.productsCount), icon: BoxIcon, bgColor: 'bg-amber-50', color: 'text-amber-600' },
  { label: 'Chiffre d\'Affaires', value: formatPrice(stats.revenue), icon: TrendingUpIcon, bgColor: 'bg-emerald-50', color: 'text-emerald-600' },
]);

const filteredCategories = computed(() => {
  const q = categorySearchQuery.value.trim().toLowerCase();
  if (!q) return availableCategories.value;
  return availableCategories.value.filter((category) =>
    `${category} ${formatCategoryLabel(category)}`.toLowerCase().includes(q),
  );
});

const formatCategoryLabel = (value: string) => {
  const normalized = value.trim().toLowerCase();
  if (normalized === 'panel') return 'Panneau';
  if (normalized === 'battery') return 'Batterie';
  if (normalized === 'inverter') return 'Onduleur';
  if (normalized === 'kit') return 'Kit complet';
  return value;
};

const sortCategories = (items: string[]) =>
  Array.from(new Set(items.map((item) => item.trim()).filter(Boolean))).sort((a, b) => a.localeCompare(b, 'fr'));

const getInitialCategory = () => availableCategories.value[0] ?? 'panel';

const getCategoryProductCount = (category: string) =>
  products.value.filter((product) => product.category === category).length;

const buildAdminProductParams = (): ProductQueryParams => {
  const params: ProductQueryParams = {
    page: adminCurrentPage.value,
    limit: ADMIN_PAGE_SIZE,
  };
  const search = searchQuery.value.trim();
  if (search) params.search = search;
  if (selectedProductFamily.value !== 'all') {
    params.family = selectedProductFamily.value;
  }
  return params;
};

const selectProductFamily = (family: ProductFamily | 'all') => {
  if (selectedProductFamily.value === family) return;
  selectedProductFamily.value = family;
  adminCurrentPage.value = 1;
  void loadData();
};

const loadData = async () => {
  loading.value = true;
  try {
    const [usersResult, productsResult, categoriesResult, summaryResult, lowStockResult] = await Promise.allSettled([
      fetchUsers({ page: 1, limit: 1 }),
      fetchAdminProducts(buildAdminProductParams()),
      fetchProductCategories(),
      fetchAdminOrderSummary(),
      fetchLowStockAlerts(),
    ]);

    const productsRes =
      productsResult.status === 'fulfilled'
        ? productsResult.value
        : { data: [], meta: { total: 0, totalPages: 1 } };
    const categoriesRes =
      categoriesResult.status === 'fulfilled' ? categoriesResult.value : [];
    const summaryRes =
      summaryResult.status === 'fulfilled'
        ? summaryResult.value
        : { revenue: 0, paidOrders: 0, totalOrders: 0, statusCounts: {} };

    stats.users =
      usersResult.status === 'fulfilled' ? usersResult.value.meta.total : 0;
    products.value = productsRes.data;
    availableCategories.value = sortCategories([
      ...categoriesRes,
      ...productsRes.data.map((product) => product.category),
    ]);
    stats.productsCount = productsRes.meta.total;
    adminMeta.value = {
      total: productsRes.meta.total,
      totalPages: productsRes.meta.totalPages,
    };

    stats.revenue = summaryRes.revenue;
    lowStockAlerts.value =
      lowStockResult.status === 'fulfilled' ? lowStockResult.value : [];
  } catch (err) {
    console.error('Error loading dashboard data:', err);
  } finally {
    loading.value = false;
  }
};

const adminGoToPage = (page: number) => {
  if (page < 1 || page > adminMeta.value.totalPages) return;
  adminCurrentPage.value = page;
  loadData();
};

const handleAdminProductSearch = () => {
  if (adminSearchTimeout) {
    clearTimeout(adminSearchTimeout);
  }
  adminSearchTimeout = setTimeout(() => {
    adminCurrentPage.value = 1;
    loadData();
  }, 300);
};

const openEditModal = (product: Product) => {
  editingId.value = product.id;
  Object.assign(form, {
    name: product.name,
    description: product.description,
    category: product.category,
    price: product.price,
    wattage: product.wattage,
    stock: product.stock,
    imageUrl: product.image ?? '',
    pdfUrl: product.pdfUrl ?? '',
  });
  showModal.value = true;
};

const handleImageUpload = async (e: Event) => {
  const file = (e.target as HTMLInputElement).files?.[0];
  if (!file) return;
  if (file.size > 5 * 1024 * 1024) {
    uploadError.value = "L'image ne doit pas dépasser 5 Mo.";
    return;
  }
  uploadError.value = '';
  uploadingImage.value = true;
  try {
    form.imageUrl = await uploadImage(file);
    toast.success('Image téléchargée avec succès !');
  } catch (err: unknown) {
    uploadError.value = extractApiErrorMessage(err, "Erreur lors de l'upload.");
    toast.error(uploadError.value);
  } finally {
    uploadingImage.value = false;
  }
};

const handlePdfUpload = async (e: Event) => {
  const file = (e.target as HTMLInputElement).files?.[0];
  if (!file) return;
  if (file.size > 10 * 1024 * 1024) {
    pdfUploadError.value = "Le PDF ne doit pas dépasser 10 Mo.";
    return;
  }
  pdfUploadError.value = '';
  uploadingPdf.value = true;
  try {
    form.pdfUrl = await uploadFile(file);
    toast.success('Fiche technique téléchargée !');
  } catch (err: unknown) {
    pdfUploadError.value = extractApiErrorMessage(err, "Erreur lors de l'upload.");
    toast.error(pdfUploadError.value);
  } finally {
    uploadingPdf.value = false;
  }
};

const handleSubmit = async () => {
  const productId = editingId.value;
  if (!productId) return;

  submitting.value = true;
  try {
    form.category = form.category.trim();
    if (!form.category) {
      toast.error('Veuillez choisir une catégorie.');
      return;
    }
    await updateProduct(productId, form);
    toast.success('Produit mis à jour !');
    showModal.value = false;
    await loadData();
  } catch (err: unknown) {
    toast.error(extractApiErrorMessage(err, 'Une erreur est survenue.'));
  } finally {
    submitting.value = false;
  }
};

const handleAddCategory = async () => {
  const value = newCategory.value.trim();
  if (!value) {
    toast.error('Saisissez un nom de catégorie.');
    return;
  }

  addingCategory.value = true;
  try {
    const saved = await createProductCategory(value);
    availableCategories.value = sortCategories([...availableCategories.value, saved]);
    form.category = saved;
    newCategory.value = '';
    toast.success('Catégorie ajoutée avec succès.');
  } catch (err: unknown) {
    toast.error(
      extractApiErrorMessage(err, 'Impossible d’ajouter la catégorie.'),
    );
  } finally {
    addingCategory.value = false;
  }
};

const startEditCategory = (category: string) => {
  editingCategory.value = category;
  editCategoryName.value = category;
};

const cancelEditCategory = () => {
  editingCategory.value = null;
  editCategoryName.value = '';
};

const handleUpdateCategory = async (category: string) => {
  const nextName = editCategoryName.value.trim();
  if (!nextName) {
    toast.error('Saisissez un nom de categorie.');
    return;
  }

  savingCategory.value = true;
  try {
    const saved = await updateProductCategory(category, nextName);
    availableCategories.value = sortCategories(
      availableCategories.value.map((item) => item === category ? saved : item),
    );
    products.value = products.value.map((product) =>
      product.category === category ? { ...product, category: saved } : product,
    );
    if (form.category === category) {
      form.category = saved;
    }
    cancelEditCategory();
    toast.success('Categorie mise a jour.');
  } catch (err: unknown) {
    toast.error(extractApiErrorMessage(err, 'Impossible de modifier la categorie.'));
  } finally {
    savingCategory.value = false;
  }
};

const confirmDeleteCategory = (category: string) => {
  categoryDeleteName.value = category;
};

const handleDeleteCategory = async () => {
  if (!categoryDeleteName.value) return;

  const category = categoryDeleteName.value;
  deletingCategory.value = category;
  try {
    await deleteProductCategory(category);
    availableCategories.value = availableCategories.value.filter((item) => item !== category);
    if (form.category === category) {
      form.category = getInitialCategory();
    }
    categoryDeleteName.value = null;
    toast.success('Categorie supprimee.');
  } catch (err: unknown) {
    toast.error(extractApiErrorMessage(err, 'Impossible de supprimer la categorie.'));
  } finally {
    deletingCategory.value = null;
  }
};

const confirmDelete = (id: string) => {
  deleteId.value = id;
};

const handleDelete = async () => {
  if (!deleteId.value) return;
  try {
    await deleteProduct(deleteId.value);
    toast.success('Produit supprimé du catalogue.');
    await loadData();
  } catch (err) {
    toast.error('Erreur lors de la suppression.');
  } finally {
    deleteId.value = null;
  }
};

onMounted(loadData);
</script>

<style scoped>
.fade-enter-active, .fade-leave-active { transition: opacity 0.3s; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>
