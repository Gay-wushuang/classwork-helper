class Visualizer {
  constructor(container) {
    this.container = container;
    this.width = 800;
    this.height = 600;
  }

  visualize(steps) {
    this.clear();
    this.renderSteps(steps);
  }

  clear() {
    d3.select(this.container).selectAll('*').remove();
  }

  renderSteps(steps) {
    const svg = d3.select(this.container)
      .append('svg')
      .attr('width', this.width)
      .attr('height', this.height);

    const stepHeight = this.height / steps.length;
    
    steps.forEach((step, index) => {
      this.renderStep(svg, step, index, stepHeight);
    });

    this.renderConnections(svg, steps, stepHeight);
  }

  renderStep(svg, step, index, stepHeight) {
    const x = 50;
    const y = index * stepHeight + stepHeight / 2;
    const radius = 30;

    // 绘制步骤节点
    svg.append('circle')
      .attr('cx', x)
      .attr('cy', y)
      .attr('r', radius)
      .attr('fill', '#4CAF50')
      .attr('stroke', '#388E3C')
      .attr('stroke-width', 2);

    // 步骤编号
    svg.append('text')
      .attr('x', x)
      .attr('y', y)
      .attr('text-anchor', 'middle')
      .attr('dominant-baseline', 'middle')
      .attr('fill', 'white')
      .attr('font-weight', 'bold')
      .text(step.id);

    // 步骤描述
    svg.append('text')
      .attr('x', x + radius + 20)
      .attr('y', y - 10)
      .attr('text-anchor', 'start')
      .attr('fill', '#333')
      .attr('font-weight', 'bold')
      .text(step.description);

    // 步骤详情
    const detailsLines = step.details.split('\n');
    detailsLines.forEach((line, lineIndex) => {
      svg.append('text')
        .attr('x', x + radius + 20)
        .attr('y', y + 15 + lineIndex * 20)
        .attr('text-anchor', 'start')
        .attr('fill', '#666')
        .attr('font-size', '12px')
        .text(line);
    });
  }

  renderConnections(svg, steps, stepHeight) {
    steps.forEach((step, index) => {
      if (index < steps.length - 1) {
        const x1 = 80;
        const y1 = index * stepHeight + stepHeight / 2;
        const x2 = 80;
        const y2 = (index + 1) * stepHeight + stepHeight / 2;

        svg.append('line')
          .attr('x1', x1)
          .attr('y1', y1)
          .attr('x2', x2)
          .attr('y2', y2)
          .attr('stroke', '#999')
          .attr('stroke-width', 2)
          .attr('stroke-dasharray', '5,5');

        // 箭头
        svg.append('path')
          .attr('d', `M ${x2} ${y2} L ${x2 - 5} ${y2 - 10} L ${x2 + 5} ${y2 - 10} Z`)
          .attr('fill', '#999');
      }
    });
  }

  // 专门用于排序算法的可视化
  visualizeSorting(arr, steps) {
    this.clear();
    
    const svg = d3.select(this.container)
      .append('svg')
      .attr('width', this.width)
      .attr('height', this.height);

    const barWidth = this.width / arr.length - 2;
    const maxValue = Math.max(...arr);

    // 绘制初始数组
    this.renderSortingState(svg, arr, 0, barWidth, maxValue);

    // 可以添加动画效果展示排序过程
  }

  renderSortingState(svg, arr, stepIndex, barWidth, maxValue) {
    const x = 50;
    const y = 100;
    const height = 300;

    arr.forEach((value, index) => {
      const barHeight = (value / maxValue) * height;
      
      svg.append('rect')
        .attr('x', x + index * (barWidth + 2))
        .attr('y', y + height - barHeight)
        .attr('width', barWidth)
        .attr('height', barHeight)
        .attr('fill', '#2196F3')
        .attr('stroke', '#1976D2')
        .attr('stroke-width', 1);

      svg.append('text')
        .attr('x', x + index * (barWidth + 2) + barWidth / 2)
        .attr('y', y + height + 20)
        .attr('text-anchor', 'middle')
        .attr('fill', '#333')
        .attr('font-size', '12px')
        .text(value);
    });
  }

  // 专门用于二进制转换的可视化
  visualizeBinaryConversion(decimal, binary) {
    this.clear();
    
    const svg = d3.select(this.container)
      .append('svg')
      .attr('width', this.width)
      .attr('height', this.height);

    const x = 100;
    const y = 150;
    const boxSize = 50;

    // 绘制十进制数
    svg.append('rect')
      .attr('x', x)
      .attr('y', y)
      .attr('width', 100)
      .attr('height', boxSize)
      .attr('fill', '#FFC107')
      .attr('stroke', '#F57C00')
      .attr('stroke-width', 2);

    svg.append('text')
      .attr('x', x + 50)
      .attr('y', y + 35)
      .attr('text-anchor', 'middle')
      .attr('fill', '#333')
      .attr('font-weight', 'bold')
      .text(decimal);

    // 绘制箭头
    svg.append('path')
      .attr('d', `M ${x + 150} ${y + 25} L ${x + 200} ${y + 25} L ${x + 190} ${y + 15} L ${x + 190} ${y + 35} Z`)
      .attr('fill', '#999');

    // 绘制二进制数
    const binaryX = x + 250;
    binary.split('').forEach((bit, index) => {
      svg.append('rect')
        .attr('x', binaryX + index * (boxSize + 5))
        .attr('y', y)
        .attr('width', boxSize)
        .attr('height', boxSize)
        .attr('fill', bit === '1' ? '#4CAF50' : '#F44336')
        .attr('stroke', '#333')
        .attr('stroke-width', 1);

      svg.append('text')
        .attr('x', binaryX + index * (boxSize + 5) + boxSize / 2)
        .attr('y', y + 35)
        .attr('text-anchor', 'middle')
        .attr('fill', 'white')
        .attr('font-weight', 'bold')
        .text(bit);
    });
  }

  // 专门用于树结构的可视化
  visualizeTree(treeData) {
    this.clear();
    
    const svg = d3.select(this.container)
      .append('svg')
      .attr('width', this.width)
      .attr('height', this.height);

    this.renderTree(svg, treeData, this.width / 2, 50, this.width / 4);
  }

  renderTree(svg, node, x, y, dx) {
    if (!node) return;

    // 绘制节点
    svg.append('circle')
      .attr('cx', x)
      .attr('cy', y)
      .attr('r', 30)
      .attr('fill', '#4CAF50')
      .attr('stroke', '#388E3C')
      .attr('stroke-width', 2);

    // 绘制节点值
    svg.append('text')
      .attr('x', x)
      .attr('y', y)
      .attr('text-anchor', 'middle')
      .attr('dominant-baseline', 'middle')
      .attr('fill', 'white')
      .attr('font-weight', 'bold')
      .text(node.value);

    // 绘制节点编号
    if (node.number) {
      svg.append('circle')
        .attr('cx', x + 20)
        .attr('cy', y - 20)
        .attr('r', 12)
        .attr('fill', '#FFC107');
      svg.append('text')
        .attr('x', x + 20)
        .attr('y', y - 18)
        .attr('text-anchor', 'middle')
        .attr('dominant-baseline', 'middle')
        .attr('fill', '#333')
        .attr('font-size', '10px')
        .attr('font-weight', 'bold')
        .text(node.number);
    }

    // 绘制左子树
    if (node.left) {
      svg.append('line')
        .attr('x1', x)
        .attr('y1', y + 30)
        .attr('x2', x - dx)
        .attr('y2', y + 80)
        .attr('stroke', '#999')
        .attr('stroke-width', 2);
      this.renderTree(svg, node.left, x - dx, y + 100, dx / 2);
    }

    // 绘制右子树
    if (node.right) {
      svg.append('line')
        .attr('x1', x)
        .attr('y1', y + 30)
        .attr('x2', x + dx)
        .attr('y2', y + 80)
        .attr('stroke', '#999')
        .attr('stroke-width', 2);
      this.renderTree(svg, node.right, x + dx, y + 100, dx / 2);
    }
  }

  // 生成示例树结构
  generateSampleTree() {
    return {
      value: 'A',
      number: 6,
      left: {
        value: 'B',
        number: 3,
        left: {
          value: 'D',
          number: 1
        },
        right: {
          value: 'E',
          number: 2
        }
      },
      right: {
        value: 'C',
        number: 5,
        right: {
          value: 'F',
          number: 4
        }
      }
    };
  }
}

// 导出Visualizer类
if (typeof module !== 'undefined' && module.exports) {
  module.exports = Visualizer;
} else {
  window.Visualizer = Visualizer;
}