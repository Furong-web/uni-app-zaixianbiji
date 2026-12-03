// uni-app 项目源码不在 src/ 子目录，而是直接位于项目根目录，
// 因此必须在 vite-plugin-uni 加载前通过环境变量指定输入目录（使用 CJS 保证先于 require 执行）。
process.env.UNI_INPUT_DIR = __dirname
process.env.UNI_OUTPUT_DIR = __dirname + '/unpackage/dist/dev/h5'
process.env.UNI_PLATFORM = 'h5'

const uni = require('@dcloudio/vite-plugin-uni').default

module.exports = {
  plugins: [uni()],
  server: {
    host: 'localhost',
    port: 5173,
    strictPort: false
  }
}
