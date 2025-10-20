<template>
  <div class="container">
    <h1>🧠 ИИ Генератор описаний товаров</h1>

    <form class="form">
      <div class="row">
        <SelectModel v-model="model" :api-url="`${API_URL}/ai/models`" required name="model"
          :onChange="selectModelHandler" />

        <select v-model="tone">
          <option>дружелюбный</option>
          <option>профессиональный</option>
          <option>юмористический</option>
          <option>эмоциональный</option>
        </select>

        <select v-model="length">
          <option value="2">2</option>
          <option value="3">3</option>
          <option value="5">5</option>
        </select>
      </div>

      <input v-model="title" type="text" placeholder="Название товара" />

      <input v-model="keywords" type="text" placeholder="Ключевые слова (через запятую)" />

      <button :disabled="loading" @click="generateByStream">
        {{ loading ? "Генерация..." : "Сгенерировать описание" }}
      </button>
    </form>

    <div v-if="result" class="result">
      <h3>Результат:</h3>
      <p>{{ result }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import SelectModel from '../components/SelectModel.vue'

const API_URL = 'http://localhost:3001'

const STORE_LLM_KEY = 'llm-model'
const STORE_TITLE_KEY = 'title'
const STORE_KEYWORDS_KEY = 'keywords'

const title = ref(localStorage.getItem(STORE_TITLE_KEY));
const keywords = ref(localStorage.getItem(STORE_KEYWORDS_KEY));
const tone = ref('дружелюбный');
const length = ref('3');
const result = ref('');
const loading = ref(false);
const model = ref(localStorage.getItem(STORE_LLM_KEY))

const selectModelHandler = (model: string | number | null) => {
  localStorage.setItem(STORE_LLM_KEY, String(model))
}

const generate = async () => {
  const titleValue = title.value?.trim()
  const keywordsValue = keywords.value?.trim()
  if (!titleValue) {
    alert('Введите название товара');
    return;
  }

  localStorage.setItem(STORE_TITLE_KEY, titleValue)
  localStorage.setItem(STORE_KEYWORDS_KEY, keywordsValue ?? '')

  loading.value = true;
  result.value = '';

  try {
    const res = await fetch(`${API_URL}/ai/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: model.value,
        title: titleValue,
        keywords: keywordsValue,
        tone: tone.value,
        length: length.value,
      }),
    });

    const data = await res.json();
    result.value = `${data.text}`.split('</think>')[1] ?? data.text;
  } catch (e) {
    result.value = 'Ошибка при обращении к серверу';
  }

  loading.value = false;
};

const generateByStream = async () => {
  const titleValue = title.value?.trim()
  const keywordsValue = keywords.value?.trim()
  if (!titleValue) {
    alert('Введите название товара');
    return;
  }

  localStorage.setItem(STORE_TITLE_KEY, titleValue)
  localStorage.setItem(STORE_KEYWORDS_KEY, keywordsValue ?? '')

  loading.value = true;
  result.value = '';

  try {
    const res = await fetch(`${API_URL}/ai/generate-stream`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: model.value,
        title: titleValue,
        keywords: keywordsValue,
        tone: tone.value,
        length: length.value,
      }),
    });

    const reader = res.body?.getReader()
    if (!reader) return

    result.value = '';
    const decoder = new TextDecoder('utf-8')

    while (true) {
      const { value, done } = await reader.read()
      if (done) break

      const chunk = decoder.decode(value, { stream: true })
      const parts = chunk.split('\n\n').filter(Boolean)

      for (const part of parts) {
        if (part === 'data: [DONE]') return
        if (part.startsWith('data:')) {
          result.value += part.replace(/^data:\s?/, '')
        }
      }
    }
    // const data = await res.json();
    // result.value = `${data.text}`.split('</think>')[1] ?? data.text;
  } catch (e) {
    result.value = 'Ошибка при обращении к серверу';
  } finally {
    loading.value = false;
  }
};
</script>

<style scoped>
.container {
  width: 100%;
  max-width: 600px;
  margin: 40px auto;
  font-family: system-ui, sans-serif;
}

.result h3 {
  display: none;
  font-size: 24px;
  margin-bottom: 20px;
}

.form {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.row {
  display: flex;
  gap: 10px;
}

.row select:nth-child(2) {
  width: 100%;
}

input,
select,
button {
  padding: 8px;
  border: 1px solid #ccc;
  border-radius: 6px;
}

button {
  background: #007bff;
  color: white;
  cursor: pointer;
}

button:disabled {
  background: #aaa;
}

.result {
  margin-top: 20px;
  background: #f6f6f6;
  padding: 12px;
  color: #000;
  border-radius: 6px;
  white-space: pre-wrap;
  word-wrap: break-word;
}
</style>
