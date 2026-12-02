#!/usr/bin/env node
// editor-core.js — loads the editor's REAL functions for tools that test or
// drive them without a browser: the engine (parse/render) and the GUI rewrite
// functions, hoisted by source sentinels from editor/figdown.html. No copy of
// their behaviour lives here. Shared by editor-check.js and editor-sweep.js.
'use strict';
const fs = require('fs');
const path = require('path');

const ENGINE = [
  process.env.FIGDOWN_HTML,
  path.join(__dirname, 'figdown.html'),
  path.join(__dirname, '..', 'editor', 'figdown.html'),
].filter(Boolean).find(p => fs.existsSync(p));

if (!ENGINE) { console.error('figdown.html not found'); process.exit(2); }
const html = fs.readFileSync(ENGINE, 'utf8');

function loadEngine() {
  const start = html.indexOf('const SHAPES');
  const end = html.indexOf('// 3. UI');
  if (start < 0 || end < 0) throw new Error('cannot locate engine in ' + ENGINE);
  return new Function(html.slice(start, end) +
    '\nreturn {parse,render,findComment,scanConnectorLine,connectorKwAt,GENRE_NODE_KW,GENRE_NODE_COLL,GENRE_KW,CHILD_KW,directiveOpts,docNodes,isId,tokenize,splitOpts,belowOptVersion,colspanToken,colspanSeg,isColspanSeg,rowMarkKey,FIGDOWN_VERSION};')();
}
const engine = loadEngine();

// Load exact UI functions by source sentinels. Each function is sliced up to
// the next top-level function declaration; no copy of its behavior lives here.
function uiFunction(name) {
  let at = html.indexOf('function ' + name + '(');
  if (at >= 6 && html.slice(at - 6, at) === 'async ') at -= 6;
  if (at < 0) throw new Error('cannot locate UI function ' + name);
  const a = html.indexOf('\nfunction ', at + 10);
  const b = html.indexOf('\nasync function ', at + 10);
  const next = a < 0 ? b : b < 0 ? a : Math.min(a, b);
  if (next < 0) throw new Error('cannot locate end of UI function ' + name);
  return html.slice(at, next);
}
function loadEditorCore() {
  const names = ['sectionRanges','sectionBounds','sectionText','sourceLineIn','candidateResult','validateGuiEdit','prepareGuiEdit',
    'lastContentLineIdx','contentZoneInsertIndex','connectorSelectionId','connectorModels','connectorSourceInfo','spliceConnector','edgeModel','connectorLabelText',
    'encodeConnectorLabel','connectorWithMid','spliceConnectorSpan','rewriteConnectorLabel','rewriteConnectorOperator','rewriteConnectorEndpoint',
    'authoredOptionSpan','connectorOptionSpan','rewriteConnectorOption','connectorOptionAbsent','flipConnector','deleteConnector',
    'splitLineComment','joinCodeComment','escapeFdString','guiGenre','guiVersion',
    'regexEscape','nextFreeId','declarationLineIdx','declarationModel','authoredQuotedValueSpan','declarationSourceInfo',
    'rewriteDeclarationLabel','rewriteTitle','rewriteFlow','classInsertIndex','upsertClassDeclaration','stripClassIdFromLine',
    'deleteClassDeclaration','insertExternalDeclaration','rewriteExternalLabel','rewriteBundleWithoutEndpoint','deleteExternalDeclaration',
    'stripExactOptionValue','ungroupDeclaration','buildLabelEdit','labelEditMatches','optionSpanOutsideLabel','rewriteOption',
    'declarationOptionAbsent',
    'docForSection','ensureFlowDirective',
    'afterLastCodeLine','ensureLayoutMarker','upsertLayoutDirective','mergePinKeys','upsertPin','clearPinKeys','clearAllPins','insertRankLine','rewriteRankLine','setNodeGroup','tableMergeEdit','swapLineBlocks','moveConnectorLine','annotationLine','addAnnotation','rewriteAnnotation','bundleLine','addBundle','rewriteBundle','setTitleNote','moveCompactFieldItem','setFlowchartRole','regionRange','typedRegions','moveRegion','addChart','removeChart','timingBlock','signalLine','timingEdit','addTimingSignal','rewriteTimingSignal','moveTimingSignal','addTimingGap','rewriteTimingGap','seqTimeItems','seqRequire','addSeqState','dropSeqLine','renameSeqState','setSeqIn','addSeqFragment','deleteSeqContainer','setTableColumnAlign','moveTableRow','moveTableColumn','addTableHeaderTier','removeTableHeaderTier',
    'splitPipeSource','buildPipeSource','delimiterParts','tableSourceInfo','tableRowsInfo','tableCellId','parseTableCellId',
    'firstTypedBlock','tableActionTarget','tableSelectionModel','tableMark','dropLinePreserveComment','rewriteTableCellOption','tableCellOptionAbsent','setTableCellText',
    'cellLineAddress','rewriteTableCellRefsRange','tableWidthValues','setTableWidths','setTableRowHighlight',
    'insertTableRow','insertTableColumn','deleteTableRow','deleteTableColumn',
    'sourceTokenSpans','commaElementSpans','classicFieldParts','bitfieldSourceInfo','bitfieldItems','bitfieldSelectionId',
    'parseBitfieldSelectionId','bitfieldSelectionModel','encodeCompactName','compactItemParts','rewriteClassicFieldName',
    'rewriteClassicFieldWidth','rewriteCompactFieldItem','rewriteFieldOption','fieldOptionAbsent','fieldOptionWritten','setBitfieldOption',
    'addBitfieldField','addBitfieldBreak','deleteBitfieldItem','moveBitfieldLine','moveBitfieldLineBefore','bitfieldBudget',
    'moveNodeLineSource','moveNodeOrderMatches','linkAddedOne','dropEmptyContainers',
    'sourceLineContexts','sourceHighlightLine','inspectorHtml','rewriteThresholdOffset','nodeLineIdx','groupNodesSource','emitPins'];
  // ensureFlowDirective reads the parsed sections through docForSection.
  const src = 'const lastDocs=[];\n'+names.map(uiFunction).join('\n');
  return new Function('parse','render','findComment','scanConnectorLine','connectorKwAt','GENRE_NODE_KW','GENRE_KW','CHILD_KW',
    'directiveOpts','docNodes','isId','tokenize','splitOpts','belowOptVersion','colspanToken','colspanSeg','isColspanSeg','rowMarkKey',
    src+
    '\nreturn {buildLabelEdit,labelEditMatches,validateGuiEdit,prepareGuiEdit,sectionRanges,nextFreeId,rewriteOption,upsertPin,clearPinKeys,clearAllPins,insertRankLine,rewriteRankLine,setNodeGroup,tableMergeEdit,moveConnectorLine,addAnnotation,rewriteAnnotation,addBundle,rewriteBundle,setTitleNote,moveCompactFieldItem,setFlowchartRole,moveRegion,addChart,removeChart,addTimingSignal,rewriteTimingSignal,moveTimingSignal,addTimingGap,rewriteTimingGap,addSeqState,dropSeqLine,renameSeqState,setSeqIn,addSeqFragment,deleteSeqContainer,setTableColumnAlign,moveTableRow,moveTableColumn,addTableHeaderTier,removeTableHeaderTier,ensureFlowDirective,'+
    'rewriteConnectorLabel,rewriteConnectorOperator,rewriteConnectorEndpoint,rewriteConnectorOption,flipConnector,deleteConnector,'+
    'rewriteTitle,rewriteFlow,upsertClassDeclaration,deleteClassDeclaration,insertExternalDeclaration,rewriteExternalLabel,'+
    'deleteExternalDeclaration,ungroupDeclaration,declarationOptionAbsent,connectorOptionAbsent,connectorSelectionId,'+
    'tableRowsInfo,tableSelectionModel,tableActionTarget,tableCellId,rewriteTableCellOption,tableCellOptionAbsent,setTableCellText,setTableWidths,setTableRowHighlight,'+
    'insertTableRow,insertTableColumn,deleteTableRow,deleteTableColumn,bitfieldItems,bitfieldSelectionId,bitfieldSelectionModel,'+
    'rewriteClassicFieldName,rewriteClassicFieldWidth,rewriteCompactFieldItem,rewriteFieldOption,fieldOptionAbsent,fieldOptionWritten,setBitfieldOption,'+
    'escapeFdString,'+
    'addBitfieldField,addBitfieldBreak,deleteBitfieldItem,moveBitfieldLine,moveBitfieldLineBefore,bitfieldBudget,'+
    'moveNodeLineSource,moveNodeOrderMatches,linkAddedOne,dropEmptyContainers,sourceLineContexts,sourceHighlightLine,rewriteThresholdOffset,groupNodesSource,emitPins,declarationLineIdx};')(
      engine.parse,engine.render,engine.findComment,engine.scanConnectorLine,engine.connectorKwAt,engine.GENRE_NODE_KW,
      engine.GENRE_KW,engine.CHILD_KW,engine.directiveOpts,engine.docNodes,engine.isId,engine.tokenize,engine.splitOpts,engine.belowOptVersion,engine.colspanToken,engine.colspanSeg,engine.isColspanSeg,engine.rowMarkKey);
}
const editorCore = loadEditorCore();

module.exports = { fs, path, html, ENGINE, engine, uiFunction, loadEditorCore, editorCore };
