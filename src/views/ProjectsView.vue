<script setup lang="ts">
	import Tiptap from '../components/Tiptap.vue'
</script>

<template>
	<div class="container">
		<div class="projects">
			<h2 class="projects-title">Мои сайты:</h2>
			<div class="projects-add">
				<div class="projects-add-title">
					Добавить новый сайт
				</div>
				<div class="projects-add-img">+</div>
			</div>
		</div>
		<Tiptap/>
	</div>
</template>

<style scoped>
.projects, .projects-add {
	display: flex;
	align-items: center;
	justify-content: space-between;
}
</style>
