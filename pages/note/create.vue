<template>
  <view class="create-page">
    <view class="header">
      <view class="back-btn" @click="goBack">‹ 返回</view>
      <view class="header-title">{{ isEdit ? '编辑笔记' : '新建笔记' }}</view>
      <button class="save-btn" @click="saveNote" :disabled="saving">
        {{ saving ? '保存中...' : '保存' }}
      </button>
    </view>

    <view class="form-wrap">
      <NoteForm
        ref="formRef"
        :title="noteTitle"
        :content="noteContent"
        :images="noteImages"
        @update:title="noteTitle = $event"
        @update:content="noteContent = $event"
        @update:images="noteImages = $event"
      />
    </view>

    <view class="publish-bar">
      <view class="switch-row" @click="isPublic = !isPublic">
        <text>公开发布</text>
        <switch :checked="isPublic" color="#FF8C00" @click.stop />
      </view>
    </view>
  </view>
</template>

<script>
import { api, isLogin } from '@/utils/request.js'
import NoteForm from '@/components/note-form/note-form.vue'

export default {
  components: { NoteForm },
  data() {
    return {
      isEdit: false,
      editNoteId: '',
      noteTitle: '',
      noteContent: '',
      noteImages: [],
      isPublic: false,
      saving: false
    }
  },
  onLoad(options) {
    if (!isLogin()) { uni.reLaunch({ url: '/pages/login/login' }); return }
    if (options.noteId) {
      this.isEdit = true
      this.editNoteId = options.noteId
      this.loadNote(options.noteId)
    }
  },
  methods: {
    async loadNote(noteId) {
      const res = await api.noteList(noteId)
      if (res.code === 0 && res.data && res.data.length > 0) {
        const note = res.data[0]
        // 绘画笔记跳转到画板编辑
        if (note.is_drawing && note.content) {
          try {
            const strokes = JSON.parse(note.content)
            uni.setStorageSync('edit_draw_strokes', strokes)
            uni.setStorageSync('edit_note_id', noteId)
            uni.setStorageSync('edit_note_title', note.title || '')
            uni.setStorageSync('edit_note_public', !!note.is_public)
            uni.redirectTo({ url: '/pages/draw/draw?edit=1' })
          } catch (e) {
            // JSON 解析失败，走普通文本编辑
            this.noteTitle = note.title || ''
            this.noteContent = note.content || ''
            this.noteImages = note.images || []
            this.noteVideoUrl = note.video_url || ''
            this.isPublic = note.is_public
          }
          return
        }
        this.noteTitle = note.title || ''
        this.noteContent = note.content || ''
        this.noteImages = note.images || []
        this.isPublic = note.is_public
      }
    },
    async saveNote() {
      if (this.saving) return
      const formData = this.$refs.formRef.getFormData()
      if (!formData.title) return uni.showToast({ title: '请输入标题', icon: 'none' })

      this.saving = true
      let res

      if (this.isEdit) {
        res = await api.noteUpdate({
          noteId: this.editNoteId,
          title: formData.title,
          content: formData.content,
          images: formData.images,
          isPublic: this.isPublic
        })
      } else {
        res = await api.noteCreate({
          title: formData.title,
          content: formData.content,
          images: formData.images,
          isPublic: this.isPublic
        })
      }

      this.saving = false
      if (res.code === 0) {
        uni.showToast({ title: this.isEdit ? '更新成功' : '创建成功', icon: 'success' })
        setTimeout(() => {
          getApp().globalData.noteTab = 'mine'
          uni.switchTab({ url: '/pages/note/index' })
        }, 1000)
      } else {
        uni.showToast({ title: res.msg || '操作失败', icon: 'none' })
      }
    },
    goBack() {
      getApp().globalData.noteTab = 'mine'
      uni.switchTab({ url: '/pages/note/index' })
    }
  }
}
</script>

<style scoped>
.create-page {
  background: #FFD700;
  min-height: 100vh;
  padding-bottom: 120rpx;
}

.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20rpx 24rpx;
  background: #fff;
  position: sticky;
  top: 0;
  z-index: 10;
}

.back-btn {
  font-size: 30rpx;
  color: #333;
  padding: 8rpx 0;
}

.header-title {
  font-size: 34rpx;
  font-weight: bold;
  color: #1a1a1a;
}

.save-btn {
  font-size: 28rpx;
  color: #fff;
  background: #FF8C00;
  padding: 12rpx 32rpx;
  border-radius: 30rpx;
  border: none;
  line-height: 1.2;
}

.save-btn[disabled] { opacity: 0.6; }

.form-wrap {
  background: #fff;
  margin: 20rpx;
  border-radius: 20rpx;
  padding: 30rpx;
  box-shadow: 0 4rpx 20rpx rgba(0,0,0,0.06);
}

.publish-bar {
  background: #fff;
  margin: 0 20rpx;
  border-radius: 20rpx;
  padding: 24rpx 30rpx;
  box-shadow: 0 4rpx 20rpx rgba(0,0,0,0.06);
}

.switch-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 30rpx;
  color: #333;
}
</style>
