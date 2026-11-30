// 报告渲染库：同一份结构化内容同时输出 Markdown 与 Word(docx)
const fs = require('fs');
const path = require('path');
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  AlignmentType, BorderStyle, WidthType, ShadingType, VerticalAlign, ImageRun, PageBreak
} = require('docx');

const FONT = { ascii: "Times New Roman", hAnsi: "Times New Roman", eastAsia: "SimSun" };
const FONT_TITLE = { ascii: "Times New Roman", hAnsi: "Times New Roman", eastAsia: "SimHei" };
const BORDER = { style: BorderStyle.SINGLE, size: 6, color: "000000" };
const BORDERS = { top: BORDER, bottom: BORDER, left: BORDER, right: BORDER };

function T(text, opts = {}) {
  return new TextRun({
    text: String(text == null ? '' : text),
    font: opts.font || FONT,
    size: opts.size || 21,
    bold: !!opts.bold,
    color: opts.color
  });
}

function P(text, opts = {}) {
  return new Paragraph({
    alignment: opts.align || AlignmentType.LEFT,
    spacing: { before: opts.before ?? 60, after: opts.after ?? 60, line: 300 },
    children: Array.isArray(text) ? text : [T(text, opts)]
  });
}

function H(text, level) {
  const size = level === 1 ? 30 : level === 2 ? 25 : 22;
  return new Paragraph({
    spacing: { before: level === 1 ? 260 : 180, after: 100, line: 300 },
    children: [new TextRun({ text, font: FONT_TITLE, size, bold: true })]
  });
}

function Code(lines) {
  return lines.map(line => new Paragraph({
    spacing: { before: 0, after: 0, line: 240 },
    shading: { fill: "F5F5F5", type: ShadingType.CLEAR },
    children: [new TextRun({
      text: line || " ",
      font: { ascii: "Consolas", hAnsi: "Consolas", eastAsia: "SimSun" },
      size: 16
    })]
  }));
}

function ImgBlock(spec, baseDir) {
  const file = path.join(baseDir, spec.file);
  if (!fs.existsSync(file)) {
    return [P(`[缺少截图 ${spec.file}]`, { color: "C00000", align: AlignmentType.CENTER })];
  }
  const data = fs.readFileSync(file);
  const out = [new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 100, after: 40 },
    children: [new ImageRun({
      type: 'png', data,
      transformation: { width: spec.width || 470, height: spec.height || 294 }
    })]
  })];
  if (spec.caption) {
    out.push(P(spec.caption, { align: AlignmentType.CENTER, size: 18, color: "666666" }));
  }
  return out;
}

function TableBlock(spec) {
  const cols = spec.header.length;
  const total = 9026;
  const widths = spec.widths || Array(cols).fill(Math.floor(total / cols));
  const headerCells = spec.header.map((h, i) => new TableCell({
    borders: BORDERS,
    width: { size: widths[i], type: WidthType.DXA },
    shading: { fill: "E8EEF7", type: ShadingType.CLEAR },
    verticalAlign: VerticalAlign.CENTER,
    children: [P(h, { bold: true, align: AlignmentType.CENTER, size: 18 })]
  }));
  const rows = [new TableRow({ children: headerCells, tableHeader: true })];
  for (const row of spec.rows) {
    rows.push(new TableRow({
      children: row.map((cell, i) => new TableCell({
        borders: BORDERS,
        width: { size: widths[i], type: WidthType.DXA },
        verticalAlign: VerticalAlign.CENTER,
        children: String(cell).split('\n').map(line =>
          P(line, { size: 17, align: AlignmentType.LEFT, before: 20, after: 20 }))
      }))
    }));
  }
  return new Table({ rows, width: { size: total, type: WidthType.DXA } });
}

function mdTable(spec) {
  const esc = s => String(s).replace(/\|/g, '\\|').replace(/\n/g, '<br>');
  const lines = [];
  lines.push('| ' + spec.header.map(esc).join(' | ') + ' |');
  lines.push('|' + spec.header.map(() => '------').join('|') + '|');
  for (const row of spec.rows) {
    lines.push('| ' + row.map(esc).join(' | ') + ' |');
  }
  return lines.join('\n');
}

function buildMarkdown(spec) {
  const out = [];
  out.push(`# ${spec.title}`);
  out.push('');
  if (spec.subtitle) { out.push(`**${spec.subtitle}**`); out.push(''); }
  if (spec.meta) {
    out.push('| 姓名 | _____________ | 学号 | _____________ |');
    out.push('|------|------|------|------|');
    out.push('| **课程名称** | JavaEE 8 程序设计 | **班级** | 24 软件 1 班 |');
    out.push('| **日期** | 2026 年 11 月 30 日 | **得分** | |');
    out.push('');
  }
  for (const b of spec.blocks) {
    switch (b.type) {
      case 'h1': out.push(`## ${b.text}`); out.push(''); break;
      case 'h2': out.push(`### ${b.text}`); out.push(''); break;
      case 'h3': out.push(`#### ${b.text}`); out.push(''); break;
      case 'p': out.push(b.text); out.push(''); break;
      case 'quote': out.push(`> ${b.text}`); out.push(''); break;
      case 'ul': b.items.forEach(i => out.push(`- ${i}`)); out.push(''); break;
      case 'ol': b.items.forEach((i, idx) => out.push(`${idx + 1}. ${i}`)); out.push(''); break;
      case 'code': out.push('```' + (b.lang || 'text')); out.push(...b.lines); out.push('```'); out.push(''); break;
      case 'table': out.push(mdTable(b)); out.push(''); break;
      case 'img':
        out.push(`![${b.caption || ''}](screenshots-exp5/${b.file.replace(/\\/g, '/')})`);
        out.push('');
        if (b.caption) { out.push(`*${b.caption}*`); out.push(''); }
        break;
      case 'pagebreak': out.push('---'); out.push(''); break;
      default: break;
    }
  }
  return out.join('\n');
}

function buildDocx(spec, baseDir) {
  const children = [];
  children.push(new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 200, after: 100 },
    children: [new TextRun({ text: spec.title, font: FONT_TITLE, size: 36, bold: true })]
  }));
  if (spec.subtitle) {
    children.push(P(spec.subtitle, { align: AlignmentType.CENTER, bold: true, size: 24 }));
  }
  if (spec.meta) {
    const w = [1300, 3400, 1200, 3126];
    const labels = ['姓名', '_____________', '学号', '_____________'];
    const row2 = ['课程名称', 'JavaEE 8 程序设计', '班级', '24 软件 1 班'];
    const row3 = ['日期', '2026 年 11 月 30 日', '得分', ''];
    const rows = [labels, row2, row3].map((r, ri) => new TableRow({
      children: r.map((c, ci) => new TableCell({
        borders: BORDERS,
        width: { size: w[ci], type: WidthType.DXA },
        children: [P(c, { align: AlignmentType.CENTER, bold: ci % 2 === 0 || ri === 0, size: 19 })]
      }))
    }));
    children.push(new Table({ rows, width: { size: 9026, type: WidthType.DXA } }));
    children.push(P('', { after: 80 }));
  }

  for (const b of spec.blocks) {
    switch (b.type) {
      case 'h1': children.push(H(b.text, 1)); break;
      case 'h2': children.push(H(b.text, 2)); break;
      case 'h3': children.push(H(b.text, 3)); break;
      case 'p': children.push(P(b.text)); break;
      case 'quote':
        children.push(new Paragraph({
          spacing: { before: 80, after: 80, line: 300 },
          shading: { fill: "FFF8E1", type: ShadingType.CLEAR },
          children: [T(b.text, { size: 19 })]
        }));
        break;
      case 'ul': b.items.forEach(i => children.push(new Paragraph({
        spacing: { before: 30, after: 30, line: 300 },
        children: [T('• ' + i)]
      }))); break;
      case 'ol': b.items.forEach((i, idx) => children.push(new Paragraph({
        spacing: { before: 30, after: 30, line: 300 },
        children: [T(`${idx + 1}. ${i}`)]
      }))); break;
      case 'code': children.push(...Code(b.lines)); break;
      case 'table': children.push(TableBlock(b)); children.push(P('', { after: 60 })); break;
      case 'img': children.push(...ImgBlock(b, baseDir)); break;
      case 'pagebreak': children.push(new Paragraph({ children: [new PageBreak()] })); break;
      default: break;
    }
  }
  return new Document({
    styles: { default: { document: { run: { font: FONT, size: 21 } } } },
    sections: [{ properties: {}, children }]
  });
}

async function writeReport(spec, outDir, imgBase) {
  fs.mkdirSync(outDir, { recursive: true });
  const md = buildMarkdown(spec);
  fs.writeFileSync(path.join(outDir, spec.file + '.md'), md, 'utf8');
  const doc = buildDocx(spec, imgBase);
  const buffer = await Packer.toBuffer(doc);
  fs.writeFileSync(path.join(outDir, spec.file + '.docx'), buffer);
  console.log('WROTE ' + spec.file + '.md / .docx');
}

module.exports = { writeReport };
