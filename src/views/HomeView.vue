<template>
  <div class="home">
    <!-- 樱花背景 Canvas -->
    <canvas ref="canvas_sakura" class="canvas-sakura"></canvas>

    <div class="content-wrapper">
      <h1 class="page-title">欢迎来到 AniShare</h1>
      <p class="page-description">一个开发练习的网站</p>
      <div class="feature-cards">
        <div class="feature-card">
          <div class="card-content">
            <h3>图库</h3>
            <p>浏览精美的动画作品</p>
          </div>
        </div>
        <div class="feature-card">
          <div class="card-content">
            <h3>资源</h3>
            <p>获取丰富的学习资源</p>
          </div>
        </div>
        <div class="feature-card">
          <div class="card-content">
            <h3>个人</h3>
            <p>管理您的个人资料</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { sakuraImgBase64 } from '@/resources/sakuraImg.js';
// Sakura 门面类，表示单个樱花
const Sakura = function(x, y, s, r, fn, idx) {
  this.x = x;
  this.y = y;
  this.s = s;
  this.r = r;
  this.fn = fn;
  this.idx = idx;
};

// SakuraList：管理所有 sakura 实例
const SakuraList = function() {
  this.list = [];
};

export default {
  name: 'HomeWithSakura',
  data() {
    return {
      sakuraNum: 100,
      limitTimes: -1,
      limitArray: [],
      // 接收 Base64 或 URL 的樱花图像
      sakuraImageSrc: sakuraImgBase64
    };
  },
  created() {
    this.initParams();
  },
  mounted() {
    this.initSakura();
    this.initSakuraList();
    this.startSakura();
    window.addEventListener('resize', this.onResize);
  },
  beforeUnmount() {
    window.removeEventListener('resize', this.onResize);
  },
  methods: {
    initParams() {
      for (let i = 0; i < this.sakuraNum; i++) {
        this.limitArray[i] = this.limitTimes;
      }
    },
    initSakura() {
      const img = new Image();
      // 使用用户传入的 Base64 或 URL
      img.src = this.sakuraImageSrc;

      Sakura.prototype.draw = function(cxt) {
        cxt.save();
        cxt.translate(this.x, this.y);
        cxt.rotate(this.r);
        cxt.drawImage(img, 0, 0, 40 * this.s, 40 * this.s);
        cxt.restore();
      };

      Sakura.prototype.update = function() {
        this.x = this.fn.x(this.x, this.y);
        this.y = this.fn.y(this.y, this.y);
        this.r = this.fn.r(this.r);

        if (
          this.x > window.innerWidth ||
          this.x < 0 ||
          this.y > window.innerHeight ||
          this.y < 0
        ) {
          if (this.fn.resetType === 'infinite' || this.limitArray[this.idx] === -1) {
            this.resetPosition();
          } else if (this.limitArray[this.idx] > 0) {
            this.resetPosition();
            this.limitArray[this.idx]--;
          }
        }
      };

      Sakura.prototype.resetPosition = function() {
        this.r = Math.random() * 6;
        if (Math.random() > 0.4) {
          this.x = Math.random() * window.innerWidth;
          this.y = 0;
        } else {
          this.x = window.innerWidth;
          this.y = Math.random() * window.innerHeight;
        }
        this.s = Math.random();
      };
    },
    initSakuraList() {
      SakuraList.prototype.push = function(s) {
        this.list.push(s);
      };
      SakuraList.prototype.update = function() {
        this.list.forEach(s => s.update());
      };
      SakuraList.prototype.draw = function(cxt) {
        this.list.forEach(s => s.draw(cxt));
      };
    },
    getRandom(option) {
      switch (option) {
        case 'x': return Math.random() * window.innerWidth;
        case 'y': return Math.random() * window.innerHeight;
        case 's': return Math.random();
        case 'r': return Math.random() * 6;
        case 'fnx': {
          const v = Math.random() - 0.3;
          return function(x) { return x + 0.1 * v - 0.5; };
        }
        case 'fny': {
          const v = 0.6 + Math.random() * 0.4;
          return function(_, y) { return y + v; };
        }
        case 'fnr': {
          const v = Math.random() * 0.015;
          return function(r) { return r + v; };
        }
      }
    },
    onResize() {
      const c = this.$refs.canvas_sakura;
      c.width = window.innerWidth;
      c.height = window.innerHeight;
    },
    startSakura() {
      const canvas = this.$refs.canvas_sakura;
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      const ctx = canvas.getContext('2d');
      const sakuraList = new SakuraList();

      for (let i = 0; i < this.sakuraNum; i++) {
        const sakura = new Sakura(
          this.getRandom('x'),
          this.getRandom('y'),
          this.getRandom('s'),
          this.getRandom('r'),
          {
            x: this.getRandom('fnx'),
            y: this.getRandom('fny'),
            r: this.getRandom('fnr'),
            resetType: 'infinite'
          },
          i
        );
        sakura.draw(ctx);
        sakuraList.push(sakura);
      }

      const loop = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        sakuraList.update();
        sakuraList.draw(ctx);
        requestAnimationFrame(loop);
      };
      loop();
    }
  }
};
</script>

<style scoped>
.home {
  position: relative;
  min-height: calc(100vh - 70px);
  background: url('@/resources/background.png') no-repeat center top;
  background-size: cover;
  margin-top: -70px;
  padding-top: 70px;
  overflow: hidden;
}

.home::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.3);
  z-index: 1;
}

.canvas-sakura {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  z-index: 0;
}

.content-wrapper {
  position: relative;
  max-width: 1200px;
  margin: 0 auto;
  padding: 40px;
  text-align: center;
  z-index: 2;
}

.page-title {
  font-size: 3rem;
  font-weight: bold;
  margin-bottom: 1rem;
  color: #ffffff;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.7);
}

.page-description {
  font-size: 1.5rem;
  margin-bottom: 3rem;
  color: #ffffff;
  text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.7);
}

.feature-cards {
  display: flex;
  justify-content: center;
  gap: 30px;
  margin-top: 40px;
  flex-wrap: wrap;
}

.feature-card {
  background: rgba(255, 255, 255, 0.15);
  backdrop-filter: blur(20px);
  padding: 20px;
  border-radius: 12px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.2);
  transition: all 0.3s ease;
  border: 1px solid rgba(255, 255, 255, 0.3);
  min-width: 180px;
  max-width: 220px;
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 120px;
}

.feature-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3);
  background: rgba(255, 255, 255, 0.25);
}

.card-content {
  text-align: center;
}

.feature-card h3 {
  font-size: 1.2rem;
  font-weight: bold;
  margin-bottom: 0.5rem;
  color: #ffffff;
  text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.5);
}

.feature-card p {
  font-size: 0.9rem;
  color: #ffffff;
  line-height: 1.4;
  text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.5);
}

@media (max-width: 768px) {
  .page-title {
    font-size: 2rem;
  }
  
  .page-description {
    font-size: 1.2rem;
  }
  
  .feature-cards {
    flex-direction: column;
    align-items: center;
  }
  
  .feature-card {
    min-width: 200px;
    max-width: 100%;
  }
}
</style>
