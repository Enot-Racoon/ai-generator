<script setup lang="ts">
import { ref, onMounted, watch, defineProps, defineEmits } from 'vue'

type Option = {
  id: string | number
  name: string
}

const props = defineProps<{
  name?: string
  apiUrl: string
  required?: boolean
  onChange?: (model: string) => void
  modelValue?: string | number | null
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: string | number | null): void
  (e: 'change', value: string | number | null): void
}>()

const options = ref<Option[]>([])
const loading = ref(false)
const error = ref<string | null>(null)

onMounted(async () => {
  loading.value = true
  try {
    const res = await fetch(props.apiUrl)
    if (!res.ok) throw new Error(`Ошибка загрузки: ${res.status}`)
    const { data } = await res.json()
    options.value = ((data ?? []) as Option[]).sort((a, b) => `${a.id}`.localeCompare(`${b.id}`))
  } catch (e: any) {
    error.value = e.message
  } finally {
    loading.value = false
  }
})

const onChange = (e: Event) => {
  const value = (e.target as HTMLSelectElement).value
  emit('update:modelValue', value)
  emit('change', value)
}
</script>

<template>
  <div class="remote-select">
    <select
      v-if="!loading && !error"
      :required="props.required"
      :value="modelValue ?? ''"
      :name="props.name"
      @change="onChange"
    >
      <option value="" disabled>Выберите...</option>
      <option
        v-for="item in options"
        :key="item.id"
        :value="item.id"
      >
        {{ String(item.id)[0]?.toUpperCase() +  String(item.id)?.substring(1)?.replace('/', ': ') }}
      </option>
    </select>

    <span v-else-if="loading">Загрузка...</span>
    <span v-else class="error">Ошибка: {{ error }}</span>
  </div>
</template>

<style scoped>
.remote-select {
  display: inline-block;
}
select {
  /* padding: 6px 10px; */
  font-size: 14px;
  padding: 8px;
  border: 1px solid #ccc;
  border-radius: 6px;
}
.error {
  color: red;
}
</style>
