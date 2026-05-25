# 俄罗斯方块小游戏 - 技术架构文档

## 系统概述

本俄罗斯方块游戏采用纯前端技术栈实现，基于 HTML5 Canvas 进行游戏渲染，使用原生 JavaScript 实现游戏逻辑，CSS3 负责样式和动画效果。

## 技术架构

### 整体架构图

```mermaid
graph TD
    A[用户输入] --> B[事件处理器]
    B --> C[游戏状态管理]
    C --> D[游戏逻辑引擎]
    D --> E[渲染引擎]
    E --> F[Canvas 绘制]
    F --> G[游戏画面]
    
    D --> H[计分系统]
    D --> I[等级系统]
    D --> J[碰撞检测]
    
    C --> K[游戏状态：idle/playing/paused/gameover]
    
    H --> L[分数/等级/行数显示]
```

### 模块划分

#### 1. 游戏主类：TetrisGame
游戏核心控制器，负责协调所有游戏模块。

**主要职责：**
- 游戏初始化
- 游戏循环控制
- 事件绑定
- 状态管理

#### 2. 方块系统：Tetromino
方块数据定义和管理。

**核心数据：**
```javascript
TETROMINOS = {
    I: { shape: [[1,1,1,1]], color: '#00f5ff' },
    O: { shape: [[1,1],[1,1]], color: '#ffd700' },
    T: { shape: [[0,1,0],[1,1,1]], color: '#a855f7' },
    S: { shape: [[0,1,1],[1,1,0]], color: '#22c55e' },
    Z: { shape: [[1,1,0],[0,1,1]], color: '#ef4444' },
    J: { shape: [[1,0,0],[1,1,1]], color: '#3b82f6' },
    L: { shape: [[0,0,1],[1,1,1]], color: '#f97316' }
}
```

#### 3. 游戏板系统：Board
10×20 的二维数组，存储方块状态。

**数据结构：**
```javascript
board = Array.from({ length: 20 }, () => Array(10).fill(null))
```

#### 4. 渲染系统：Renderer
基于 Canvas 2D API 的渲染引擎。

**核心功能：**
- 绘制游戏板
- 绘制当前方块
- 绘制下一个方块预览
- 绘制已固定的方块

#### 5. 碰撞检测系统：CollisionDetector
检测方块移动的合法性。

**检测规则：**
- 边界检测（左右下边界）
- 方块重叠检测

## 核心算法

### 1. 方块旋转算法
```javascript
rotatePiece() {
    // 顺时针旋转：列变行，反转每列
    const rotated = shape[0].map((_, colIndex) => 
        shape.map(row => row[colIndex]).reverse()
    );
    
    // 墙踢检测：尝试偏移以找到合法位置
    const kicks = [-1, 1, -2, 2];
    for (const kick of kicks) {
        if (isValidPosition(kick, 0, rotated)) {
            applyRotation(kick, rotated);
            break;
        }
    }
}
```

### 2. 行消除算法
```javascript
clearLines() {
    for (row from bottom to top) {
        if (row is full) {
            remove row;
            add empty row at top;
            clearedLines++;
        }
    }
    updateScore(clearedLines);
}
```

### 3. 游戏循环
```javascript
gameLoop(currentTime) {
    if (currentTime - lastDropTime > dropInterval) {
        if (!movePiece(0, 1)) {
            lockPiece();
        }
        lastDropTime = currentTime;
    }
    draw();
    requestAnimationFrame(gameLoop);
}
```

## 数据流

```
用户输入 → 事件处理器 → 状态变更 → 碰撞检测 → 更新游戏板 → 渲染 → 显示
                                    ↓
                              行消除检测 → 计分 → 等级提升
```

## 游戏状态机

```mermaid
stateDiagram-v2
    [*] --> idle
    idle --> playing: 点击开始
    playing --> paused: 按P键
    paused --> playing: 按P键
    playing --> gameover: 方块到顶
    gameover --> playing: 重新开始
```

## 接口设计

### TetrisGame 类方法

| 方法名 | 参数 | 返回值 | 描述 |
|-------|------|--------|------|
| init | 无 | void | 初始化游戏 |
| start | 无 | void | 开始游戏 |
| pause | 无 | void | 暂停/继续 |
| spawnPiece | 无 | void | 生成新方块 |
| movePiece | dx, dy | boolean | 移动方块 |
| rotatePiece | 无 | void | 旋转方块 |
| hardDrop | 无 | void | 硬降落 |
| lockPiece | 无 | void | 锁定方块 |
| clearLines | 无 | void | 消除行 |
| draw | 无 | void | 渲染画面 |
| gameOver | 无 | void | 游戏结束处理 |

## 文件结构

```
/workspace/
├── index.html              # HTML结构和CSS样式
├── game.js                 # 游戏核心逻辑
└── .trae/documents/
    ├── prd.md              # 产品需求文档
    └── tech-arch.md        # 技术架构文档
```

## 性能优化策略

1. **Canvas 渲染优化**
   - 使用 requestAnimationFrame 进行流畅渲染
   - 避免频繁创建 DOM 元素

2. **内存优化**
   - 复用数组对象
   - 及时清理无用引用

3. **输入处理优化**
   - 键盘事件节流
   - 状态检查避免无效操作
