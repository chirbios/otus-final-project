import { reactive, ref } from 'vue'
import { usePageStore } from './usePageStore'

export interface Project {
  id: number
  name: string
  createdAt: number
  updatedAt: number
  seo?: {
    title?: string
    description?: string
    keywords?: string
  }
}

export const useProjectsStore = () => {
  const STORAGE_KEY = 'wysiwyg-projects'
  const CURRENT_PROJECT_KEY = 'wysiwyg-current-project-id'

  const state = reactive({
    projects: [] as Project[],
    currentProjectId: null as number | null,
  })

  const loadProjects = () => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) {
        state.projects = JSON.parse(saved)
      } else {
        // Создаем дефолтный проект
        const defaultProject: Project = {
          id: Date.now(),
          name: 'Моя страница',
          createdAt: Date.now(),
          updatedAt: Date.now(),
        }
        state.projects = [defaultProject]
        saveProjects()
      }

      // Загружаем текущий проект
      const currentId = localStorage.getItem(CURRENT_PROJECT_KEY)
      if (currentId) {
        state.currentProjectId = Number(currentId)
      } else if (state.projects.length > 0) {
        state.currentProjectId = state.projects[0].id
        saveCurrentProject()
      }
    } catch (error) {
      console.error('Ошибка загрузки проектов:', error)
      state.projects = []
    }
  }

  const saveProjects = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.projects))
    } catch (error) {
      console.error('Ошибка сохранения проектов:', error)
    }
  }

  const saveCurrentProject = () => {
    if (state.currentProjectId) {
      localStorage.setItem(CURRENT_PROJECT_KEY, String(state.currentProjectId))
    }
  }

  const createProject = (name: string): Project => {
    const newProject: Project = {
      id: Date.now(),
      name: name || `Проект ${state.projects.length + 1}`,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    }
    state.projects.push(newProject)
    saveProjects()
    return newProject
  }

  const deleteProject = (id: number) => {
    const index = state.projects.findIndex(p => p.id === id)
    if (index !== -1) {
      state.projects.splice(index, 1)
      saveProjects()
      
      // Если удалили текущий проект, выбираем первый доступный
      if (state.currentProjectId === id) {
        if (state.projects.length > 0) {
          state.currentProjectId = state.projects[0].id
        } else {
          state.currentProjectId = null
        }
        saveCurrentProject()
      }
    }
  }

  const setCurrentProject = (id: number) => {
    const project = state.projects.find(p => p.id === id)
    if (project) {
      state.currentProjectId = id
      saveCurrentProject()
      return true
    }
    return false
  }

  const updateProject = (id: number, updates: Partial<Project>) => {
    const project = state.projects.find(p => p.id === id)
    if (project) {
      Object.assign(project, updates, { updatedAt: Date.now() })
      saveProjects()
      return true
    }
    return false
  }

  const getCurrentProject = () => {
    return state.projects.find(p => p.id === state.currentProjectId) || null
  }

  // Инициализация при создании
  loadProjects()

  return {
    state,
    createProject,
    deleteProject,
    setCurrentProject,
    updateProject,
    getCurrentProject,
    loadProjects,
  }
}
