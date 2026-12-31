/* Word (.docx) writer for the report model: headings, paragraphs,
   tables with a repeated header row, PNG figures, links, page numbers.
   Needs V2ZIP from xlsx.js; no library. */
window.V2DOCX = async ({title, author, lang, landscape, footer, pageWord, blocks}) => {
  const X = s => String(s ?? "").replace(/[&<>"]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"})[c]).replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g, "");
  const H = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n', O = "http://schemas.openxmlformats.org/", W = `${O}wordprocessingml/2006/main`, RT = `${O}officeDocument/2006/relationships/`;
  const pw = landscape ? 16838 : 11906, ph = landscape ? 11906 : 16838, mar = 1134, tw = pw - 2 * mar, rels = [], media = [];
  const rel = (type, target, ext) => { rels.push(`<Relationship Id="rId${rels.length + 10}" Type="${RT}${type}" Target="${X(target)}"${ext ? ' TargetMode="External"' : ""}/>`); return `rId${rels.length + 9}`; };
  const run = (t, p = "") => `<w:r>${p ? `<w:rPr>${p}</w:rPr>` : ""}<w:t xml:space="preserve">${X(t)}</w:t></w:r>`;
  const para = (inner, style, extra = "") => `<w:p><w:pPr>${style ? `<w:pStyle w:val="${style}"/>` : ""}${extra}</w:pPr>${inner}</w:p>`;
  const runs = b => (b.runs || [{t: b.text}]).map(r => r.href ? `<w:hyperlink r:id="${rel("hyperlink", r.href, 1)}">${run(r.t, '<w:rStyle w:val="Hyperlink"/>')}</w:hyperlink>` : run(r.t, r.b ? "<w:b/>" : "")).join("");
  let pic = 0; const body = [];
  for (const b of blocks) {
    if (/^h[123]$/.test(b.k)) body.push(para(run(b.text), b.k === "h1" ? "Title" : "Heading" + (b.k[1] - 1)));
    else if (b.k === "p") body.push(para(runs(b)));
    else if (b.k === "note") body.push(para(runs(b), "Note"));
    else if (b.k === "list") b.items.forEach(i => body.push(para(runs(i), "ListBullet", '<w:numPr><w:ilvl w:val="0"/><w:numId w:val="1"/></w:numPr>')));
    else if (b.k === "table") {
      const sum = b.widths.reduce((a, c) => a + c, 0), ws = b.widths.map(v => Math.round(v / sum * tw));
      const cell = (v, i, head) => `<w:tc><w:tcPr><w:tcW w:w="${ws[i]}" w:type="dxa"/>${head ? '<w:shd w:val="clear" w:color="auto" w:fill="E3EADF"/>' : ""}</w:tcPr>${para(run(v, head ? "<w:b/>" : ""), "TableText", b.num[i] ? '<w:jc w:val="right"/>' : "")}</w:tc>`;
      if (b.title) body.push(para(run(b.title), "Caption", "<w:keepNext/>"));
      body.push(`<w:tbl><w:tblPr><w:tblStyle w:val="Report"/><w:tblW w:w="${tw}" w:type="dxa"/><w:tblLayout w:type="fixed"/><w:tblLook w:val="0420" w:firstRow="1" w:noVBand="1"/></w:tblPr><w:tblGrid>${ws.map(v => `<w:gridCol w:w="${v}"/>`).join("")}</w:tblGrid>` +
        `<w:tr><w:trPr><w:cantSplit/><w:tblHeader/></w:trPr>${b.head.map((v, i) => cell(v, i, 1)).join("")}</w:tr>${b.rows.map(r => `<w:tr><w:trPr><w:cantSplit/></w:trPr>${r.map((v, i) => cell(v, i)).join("")}</w:tr>`).join("")}</w:tbl>`, para("", "Gap"));
    } else if (b.k === "fig") {
      const n = ++pic; media.push([`word/media/image${n}.png`, b.png]); const id = rel("image", `media/image${n}.png`);
      const full = tw * 635, cx = Math.round(full * (b.share || 1)), cy = Math.round(cx * b.h / b.w);
      if (b.title) body.push(para(run(b.title), "Caption", "<w:keepNext/>"));
      body.push(para(`<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${cx}" cy="${cy}"/><wp:docPr id="${n}" name="Figure ${n}" descr="${X(b.alt || b.title)}"/><a:graphic xmlns:a="${O}drawingml/2006/main"><a:graphicData uri="${O}drawingml/2006/picture"><pic:pic xmlns:pic="${O}drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="${n}" name="image${n}.png"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="${id}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>`));
    }
  }
  const st = (id, name, ppr, rpr, more = "") => `<w:style w:type="paragraph" w:styleId="${id}"><w:name w:val="${name}"/><w:basedOn w:val="Normal"/>${more}<w:qFormat/><w:pPr>${ppr}</w:pPr><w:rPr>${rpr}</w:rPr></w:style>`;
  const next = '<w:next w:val="Normal"/>', head = (id, name, lvl, sz, before) => st(id, name, `<w:keepNext/><w:keepLines/><w:spacing w:before="${before}" w:after="80"/><w:outlineLvl w:val="${lvl}"/>`, `<w:b/><w:color w:val="1F4D3A"/><w:sz w:val="${sz}"/>`, next);
  const styles = H + `<w:styles xmlns:w="${W}"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Calibri" w:eastAsia="Calibri"/><w:sz w:val="22"/><w:lang w:val="${lang}"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="120" w:line="264" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>` +
    '<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style>' +
    st("Title", "Title", '<w:keepNext/><w:spacing w:after="60" w:line="240" w:lineRule="auto"/>', '<w:b/><w:color w:val="1F4D3A"/><w:sz w:val="40"/>', next) + head("Heading1", "heading 1", 0, 28, 280) + head("Heading2", "heading 2", 1, 24, 200) +
    st("Caption", "caption", '<w:keepNext/><w:spacing w:before="120" w:after="60"/>', "<w:b/>") + st("Note", "Note", '<w:spacing w:after="100"/>', '<w:color w:val="4A5F52"/><w:sz w:val="20"/>') +
    st("TableText", "Table Text", '<w:spacing w:before="20" w:after="20" w:line="240" w:lineRule="auto"/>', '<w:sz w:val="20"/>') + st("Gap", "Table Gap", '<w:spacing w:after="0" w:line="160" w:lineRule="exact"/>', "") + st("ListBullet", "List Bullet", '<w:spacing w:after="60"/><w:ind w:left="340" w:hanging="227"/>', "") + st("Footer", "footer", '<w:spacing w:after="0"/>', '<w:color w:val="4A5F52"/><w:sz w:val="18"/>') +
    '<w:style w:type="character" w:styleId="Hyperlink"><w:name w:val="Hyperlink"/><w:rPr><w:color w:val="1F5C8A"/><w:u w:val="single"/></w:rPr></w:style>' +
    '<w:style w:type="table" w:default="1" w:styleId="TableNormal"><w:name w:val="Normal Table"/><w:tblPr><w:tblCellMar><w:left w:w="80" w:type="dxa"/><w:right w:w="80" w:type="dxa"/></w:tblCellMar></w:tblPr></w:style>' +
    '<w:style w:type="table" w:styleId="Report"><w:name w:val="Report Table"/><w:basedOn w:val="TableNormal"/><w:tblPr><w:tblBorders><w:top w:val="single" w:sz="8" w:color="1F4D3A"/><w:bottom w:val="single" w:sz="8" w:color="1F4D3A"/><w:insideH w:val="single" w:sz="4" w:color="C9D3C6"/></w:tblBorders></w:tblPr></w:style></w:styles>';
  const doc = H + `<w:document xmlns:w="${W}" xmlns:r="${O}officeDocument/2006/relationships" xmlns:wp="${O}drawingml/2006/wordprocessingDrawing"><w:body>${body.join("")}<w:sectPr><w:footerReference w:type="default" r:id="rId3"/><w:pgSz w:w="${pw}" w:h="${ph}"${landscape ? ' w:orient="landscape"' : ""}/><w:pgMar w:top="${mar}" w:right="${mar}" w:bottom="${mar}" w:left="${mar}" w:header="567" w:footer="567" w:gutter="0"/></w:sectPr></w:body></w:document>`;
  const fld = c => `<w:r><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:instrText xml:space="preserve"> ${c} </w:instrText></w:r><w:r><w:fldChar w:fldCharType="separate"/></w:r><w:r><w:t>1</w:t></w:r><w:r><w:fldChar w:fldCharType="end"/></w:r>`;
  const foot = H + `<w:ftr xmlns:w="${W}">${para(run(footer) + `<w:r><w:tab/></w:r>` + run(pageWord + " ") + fld("PAGE"), "Footer", `<w:tabs><w:tab w:val="right" w:pos="${tw}"/></w:tabs>`)}</w:ftr>`;
  const num = H + `<w:numbering xmlns:w="${W}"><w:abstractNum w:abstractNumId="0"><w:lvl w:ilvl="0"><w:start w:val="1"/><w:numFmt w:val="bullet"/><w:lvlText w:val="•"/><w:lvlJc w:val="left"/><w:pPr><w:ind w:left="340" w:hanging="227"/></w:pPr></w:lvl></w:abstractNum><w:num w:numId="1"><w:abstractNumId w:val="0"/></w:num></w:numbering>`;
  const WT = "application/vnd.openxmlformats-officedocument.wordprocessingml.", now = new Date().toISOString().slice(0, 19) + "Z";
  return window.V2ZIP([
    ["[Content_Types].xml", H + `<Types xmlns="${O}package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Override PartName="/word/document.xml" ContentType="${WT}document.main+xml"/><Override PartName="/word/styles.xml" ContentType="${WT}styles+xml"/><Override PartName="/word/numbering.xml" ContentType="${WT}numbering+xml"/><Override PartName="/word/footer1.xml" ContentType="${WT}footer+xml"/><Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/></Types>`],
    ["_rels/.rels", H + `<Relationships xmlns="${O}package/2006/relationships"><Relationship Id="rId1" Type="${RT}officeDocument" Target="word/document.xml"/><Relationship Id="rId2" Type="${O}package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>`],
    ["docProps/core.xml", H + `<cp:coreProperties xmlns:cp="${O}package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><dc:title>${X(title)}</dc:title><dc:creator>${X(author)}</dc:creator><dc:language>${lang}</dc:language><dcterms:created xsi:type="dcterms:W3CDTF">${now}</dcterms:created></cp:coreProperties>`],
    ["word/document.xml", doc], ["word/styles.xml", styles], ["word/numbering.xml", num], ["word/footer1.xml", foot],
    ["word/_rels/document.xml.rels", H + `<Relationships xmlns="${O}package/2006/relationships"><Relationship Id="rId1" Type="${RT}styles" Target="styles.xml"/><Relationship Id="rId2" Type="${RT}numbering" Target="numbering.xml"/><Relationship Id="rId3" Type="${RT}footer" Target="footer1.xml"/>${rels.join("")}</Relationships>`],
    ...media], WT + "document");
};
