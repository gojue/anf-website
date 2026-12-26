<script setup>
import { computed } from 'vue'
import commands from './commands.json'
const props = defineProps({ step: Number })
const tokens = computed(() =>
  commands[props.step].split(
    /(\.\/anf|--[\w-]+|sha256sum|\btar\b|\bcd\b|\bGET\b|\bdocs\.example\.test\b|\badmin\.example\.test\b|\bfor\b|\bdone\b|\bdo\b)/g
  )
)
</script>

<template>
  <pre
    class="mono"
    aria-label="Linux"
  ><template v-for="(part,index) in tokens" :key="index"><template v-if="index%2===0">{{part}}</template><span v-else-if="part.includes('.example.test')" :class="part.startsWith('docs')?'host-allowed':'host-restricted'">{{part}}</span><span v-else-if="part.startsWith('--') || part==='GET'">{{part}}</span><b v-else>{{part}}</b></template></pre>
</template>
