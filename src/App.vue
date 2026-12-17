<script>
import SiteHeader from './components/SiteHeader.vue'
export default {
  name: 'HotelApp',
  components: { SiteHeader },
  props: { page: { type: Object, required: true } }
}
</script>
<template>
  <SiteHeader />
  <component :is="page" />
</template>
