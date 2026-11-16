<template>
  <div class="settings-section">
    <el-form :model="form" :label-width="section.labelWidth || '180px'" class="ss-form">
      <el-form-item v-for="f in visibleFields" :key="f.key" :label="f.label">
        <template v-if="f.type === 'radio'">
          <el-radio-group v-model="form[f.key]">
            <el-radio v-for="opt in (f.options || [])" :key="opt.value" :value="opt.value">{{ opt.label }}</el-radio>
          </el-radio-group>
        </template>
        <!-- switch：开关按钮。值 1=开、2=关（与 radio 的 valueType:number 同口径），拨动后立即保存。
             取值一律走 formSwitchValue()，不要直接 v-model="form[f.key]"（原因见该函数的注释） -->
        <template v-else-if="f.type === 'switch'">
          <el-switch :model-value="formSwitchValue(f.key)" :active-value="1" :inactive-value="2"
            :loading="saving" :active-text="f.activeText || '开启'" :inactive-text="f.inactiveText || '关闭'"
            style="--el-switch-on-color: #13ce66" @update:model-value="setSwitchValue(f.key, $event)" />
        </template>
        <template v-else-if="f.type === 'select'">
          <el-select v-model="form[f.key]" :placeholder="f.placeholder || '请选择'" :style="controlStyle(f)">
            <el-option v-for="opt in (f.options || [])" :key="opt.value" :label="opt.label" :value="opt.value" />
          </el-select>
        </template>
        <template v-else-if="f.type === 'number'">
          <el-input-number v-model="form[f.key]" :min="f.min != null ? f.min : 0" :step="f.step || 1"
            :precision="f.precision" :controls-position="'right'" :style="controlStyle(f)" />
          <span v-if="f.suffix" class="ss-suffix">{{ f.suffix }}</span>
        </template>
        <template v-else-if="f.type === 'textarea'">
          <el-input v-model="form[f.key]" type="textarea" :rows="f.rows || 4"
            :placeholder="f.placeholder || ''" :style="controlStyle(f)" />
        </template>
        <template v-else-if="f.type === 'password'">
          <el-input v-model="form[f.key]" type="password" show-password :placeholder="f.placeholder || ''"
            :style="controlStyle(f)" />
        </template>
        <template v-else-if="f.type === 'image'">
          <FileUploader v-model="form[f.key]" :endpoint="f.endpoint || '/admin/attachment/upload'"
            accept="image/*" :tip="f.tip || '上传图片'" />
          <div v-if="f.hint" class="ss-hint">{{ f.hint }}</div>
        </template>
        <template v-else-if="f.type === 'file'">
          <FileUploader v-model="form[f.key]" :endpoint="f.endpoint || '/admin/attachment/uploadOtherFile'"
            :accept="f.accept || '*'" :show-link="false" :tip="f.tip || '上传文件'" />
        </template>
        <template v-else-if="f.type === 'rich'">
          <RichEditor v-model="form[f.key]" :height="f.height || 420" />
        </template>
        <el-input v-else v-model="form[f.key]" :placeholder="f.placeholder || ''" :style="controlStyle(f)" />
        <div v-if="f.hint && f.type !== 'image'" class="ss-hint">{{ f.hint }}</div>
      </el-form-item>
    </el-form>

    <div v-if="section.tips && section.tips.length" class="ss-tips">
      <p v-for="(t, i) in section.tips" :key="i" v-html="t" />
    </div>

    <div v-if="!section.noSave" class="ss-actions">
      <el-button v-if="section.extra" :type="section.extra.type || 'default'" @click="section.extra.onClick">
        {{ section.extra.text }}
      </el-button>
      <el-button type="primary" :loading="saving" @click="emit('save')">{{ section.saveText || '立即保存' }}</el-button>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import FileUploader from './FileUploader.vue'
import RichEditor from './RichEditor.vue'

const props = defineProps({
  section: { type: Object, required: true },
  form: { type: Object, required: true },
  saving: { type: Boolean, default: false }
})
const emit = defineEmits(['save'])

const visibleFields = computed(() => (props.section.fields || []).filter((f) => {
  if (!f.showIf) return true
  if (typeof f.showIf === 'function') return f.showIf(props.form)
  return String(props.form[f.showIf.key]) === String(f.showIf.value)
}))

/* formSwitchValue:把表单里的值转成 el-switch 认识的 1 / 2。
   为什么要转：数据源可能是 '1'/'2' 字符串、可能为空（分组没加载到时 resolveSource 会退回整棵 data），
   而 el-switch 只把「严格等于 active-value(1)」当开，其它值一律按关渲染（标签变灰）。
   ⚠ 不要用 v-model 直连：el-switch 内部还有 `modelValue === false → 非受控` 的分支，
   值形态不对时会反复 emit inactiveValue，把库里的状态改掉（2026-11-16 踩过）。 */
function formSwitchValue(key) {
  // 取当前值（可能来自后端 string '1'/'2'，也可能是 undefined）
  const v = props.form?.[key]
  // 只有明确是「关」才算关：字符串 '2' 或数字 2
  const off = v === 2 || v === '2'
  // 返回 el-switch 的 active-value / inactive-value
  return off ? 2 : 1
}

/* setSwitchValue:用户拨动开关时写回表单并立即保存（对应 @update:model-value） */
function setSwitchValue(key, val) {
  // 写回归一后的数字值，保证提交给后端的一定是 1 或 2
  props.form[key] = val === 1 ? 1 : 2
  // 拨动即保存（与原来 @change 的行为一致）
  emit('save')
}

function controlStyle(f) {
  if (!f.width) return { width: '380px' }
  return { width: typeof f.width === 'number' ? f.width + 'px' : f.width }
}
</script>

<style scoped>
.ss-form { max-width: 1000px; }
.ss-hint { color: #909399; font-size: 12.5px; line-height: 1.6; margin-top: 4px; white-space: pre-line; }
.ss-suffix { margin-left: 8px; color: #606266; font-size: 13.5px; }
.ss-tips { margin: 8px 0 0; padding: 12px 16px; background: #f4f8ff; border: 1px solid #d9ecff;
  border-radius: 4px; color: #606266; font-size: 13.5px; line-height: 1.8; max-width: 900px; }
.ss-tips p { margin: 0; }
.ss-actions { display: flex; gap: 10px; padding: 16px 0 4px; }
</style>
