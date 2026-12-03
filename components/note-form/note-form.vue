<template>
  <view class="form-container">
    <input class="title-input" v-model="innerTitle" placeholder="笔记标题" @input="emitChange" />

    <textarea class="content-input" v-model="innerContent" placeholder="开始写笔记..."
      :auto-height="false" :style="{ height: textareaHeight }" @input="emitChange" />

    <!-- 图片上传区域 -->
    <view class="image-section">
      <view class="image-label">添加图片</view>
      <view class="image-list">
        <view class="image-item" v-for="(img, idx) in innerImages" :key="idx">
          <image :src="img" class="image-preview" mode="aspectFill" @click="previewImage(idx)" />
          <view class="image-remove" @click="removeImage(idx)">✕</view>
        </view>
        <view class="image-add" @click="chooseImage" v-if="innerImages.length < 9">
          <text class="add-icon">+</text>
          <text class="add-text">{{ innerImages.length === 0 ? '上传图片' : '' }}</text>
        </view>
      </view>
      <text class="image-hint" v-if="innerImages.length > 0">共 {{ innerImages.length }} 张，点击图片可预览</text>
    </view>
  </view>
</template>

<script>
export default {
  name: 'NoteForm',
  props: {
    title: { type: String, default: '' },
    content: { type: String, default: '' },
    videoUrl: { type: String, default: '' },
    images: { type: Array, default: () => [] },
    textareaHeight: { type: String, default: '40vh' }
  },
  emits: ['update:title', 'update:content', 'update:videoUrl', 'update:images'],
  data() {
    return {
      innerTitle: this.title,
      innerContent: this.content,
      innerImages: this.images && Array.isArray(this.images) ? [...this.images] : []
    }
  },
  watch: {
    title(val) { this.innerTitle = val },
    content(val) { this.innerContent = val },
    images(val) { this.innerImages = Array.isArray(val) ? [...val] : [] }
  },
  methods: {
    emitChange() {
      this.$emit('update:title', this.innerTitle)
      this.$emit('update:content', this.innerContent)
      this.$emit('update:videoUrl', '')
    },
    chooseImage() {
      uni.chooseImage({
        count: 9 - this.innerImages.length,
        sizeType: ['compressed'],
        sourceType: ['album', 'camera'],
        success: (res) => {
          const tempFiles = res.tempFilePaths
          tempFiles.forEach(filePath => {
            this.fileToBase64(filePath)
          })
        },
        fail: (err) => {
          if (err.errMsg.indexOf('cancel') === -1) {
            uni.showToast({ title: '选择图片失败', icon: 'none' })
          }
        }
      })
    },
    fileToBase64(filePath) {
      uni.showLoading({ title: '处理中...' })

      // H5 平台：uni.getFileSystemManager 不可用，使用原生 fetch + FileReader
      if (typeof window !== 'undefined') {
        fetch(filePath)
          .then(res => res.blob())
          .then(blob => {
            const reader = new FileReader()
            reader.onload = (e) => {
              this.innerImages.push(e.target.result)
              this.$emit('update:images', [...this.innerImages])
              uni.hideLoading()
            }
            reader.onerror = () => {
              uni.hideLoading()
              // 降级：直接用临时路径
              this.innerImages.push(filePath)
              this.$emit('update:images', [...this.innerImages])
            }
            reader.readAsDataURL(blob)
          })
          .catch(() => {
            uni.hideLoading()
            // fetch 失败，直接用临时路径
            this.innerImages.push(filePath)
            this.$emit('update:images', [...this.innerImages])
          })
        return
      }

      // 小程序/App平台：使用 getFileSystemManager
      const fs = uni.getFileSystemManager()
      fs.readFile({
        filePath: filePath,
        encoding: 'base64',
        success: (res) => {
          const ext = filePath.split('.').pop().toLowerCase() || 'jpg'
          const mimeType = ext === 'png' ? 'image/png' : ext === 'gif' ? 'image/gif' : 'image/jpeg'
          const base64 = `data:${mimeType};base64,${res.data}`
          this.innerImages.push(base64)
          this.$emit('update:images', [...this.innerImages])
          uni.hideLoading()
        },
        fail: () => {
          uni.hideLoading()
          this.innerImages.push(filePath)
          this.$emit('update:images', [...this.innerImages])
          uni.showToast({ title: '已添加图片（临时路径）', icon: 'none' })
        }
      })
    },
    removeImage(idx) {
      this.innerImages.splice(idx, 1)
      this.$emit('update:images', [...this.innerImages])
    },
    previewImage(idx) {
      uni.previewImage({
        urls: this.innerImages,
        current: this.innerImages[idx]
      })
    },
    getFormData() {
      return {
        title: this.innerTitle.trim(),
        content: this.innerContent,
        videoUrl: '',
        images: [...this.innerImages]
      }
    }
  }
}
</script>

<style scoped>
.form-container { padding: 0; }

.title-input {
  height: 88rpx;
  border-bottom: 2rpx solid #e5e5e5;
  font-size: 36rpx;
  font-weight: bold;
  margin-bottom: 24rpx;
  padding: 0 10rpx;
}

.content-input {
  width: 100%;
  font-size: 30rpx;
  line-height: 1.8;
  color: #333;
  padding: 10rpx;
  box-sizing: border-box;
  min-height: 400rpx;
}

/* 图片上传 */
.image-section {
  margin-top: 30rpx;
  border-top: 1rpx solid #f0f0f0;
  padding-top: 24rpx;
}
.image-label {
  font-size: 28rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 16rpx;
}
.image-list {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
}
.image-item {
  width: 180rpx;
  height: 180rpx;
  border-radius: 12rpx;
  position: relative;
  overflow: hidden;
  background: #f5f5f5;
}
.image-preview {
  width: 100%;
  height: 100%;
}
.image-remove {
  position: absolute;
  top: 4rpx;
  right: 4rpx;
  width: 40rpx;
  height: 40rpx;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.55);
  color: #fff;
  font-size: 24rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  line-height: 1;
}
.image-add {
  width: 180rpx;
  height: 180rpx;
  border: 2rpx dashed #ddd;
  border-radius: 12rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8rpx;
  background: #fafafa;
  transition: all 0.2s;
}
.image-add:active {
  background: #f0f0f0;
  border-color: #FF8C00;
}
.add-icon {
  font-size: 56rpx;
  color: #ccc;
  line-height: 1;
}
.add-text {
  font-size: 22rpx;
  color: #999;
}
.image-hint {
  font-size: 22rpx;
  color: #bbb;
  margin-top: 12rpx;
  display: block;
}
</style>
