class OpenGrid {
    static THEMES = {
        classic: { classes: [], rowHeight: 35, rowPadding: 20, lineHeightMultiplier: 1.5, cellPaddingX: 32 },
        lean: { classes: ['opengridjs-theme-lean'], rowHeight: 30, rowPadding: 12, lineHeightMultiplier: 1.45, cellPaddingX: 24 },
        lumabrowser: { classes: ['opengridjs-theme-lean', 'opengridjs-theme-lumabrowser'], rowHeight: 30, rowPadding: 12, lineHeightMultiplier: 1.45, cellPaddingX: 24 },
    };

    static CONTENT_SAMPLE_ROWS = 200;
    static CONTENT_MIN_CAP = 320;

    static CONTENT_FIT_LINES = 3;
    static CONTENT_FIT_WIDTH = 150;
    static CONTENT_SCROLL_WIDTH = 260;

    static DEFAULT_THEME = 'lean';

    loadMoreDataFunction = null;
    canLoadMoreData = true;
    isLoadingMoreData = false;
    loadedAtGridHeight = []

    constructor(className, data, gridHeight, setup = {}, loadMoreDataFunction = null) {
        this.className = className;
        this.sortState = { column: null, direction: null };
        this.gridData = [];
        this.headerData = [];
        this.theme = OpenGrid.THEMES[setup.theme] ? setup.theme : OpenGrid.DEFAULT_THEME;
        const themeMetrics = OpenGrid.THEMES[this.theme];
        this.gridRowPxSize = typeof setup.rowHeight === 'number' ? setup.rowHeight : themeMetrics.rowHeight;
        this.cellPaddingX = themeMetrics.cellPaddingX;
        this.gridRowPxVisibleArea = gridHeight;
        this.autoHeight = setup.autoHeight === true;
        this.maxGridHeight = gridHeight;
        this.showMoreRows = this.autoHeight && setup.moreRowsIndicator !== false;
        this.columnSizing = setup.columnSizing === 'content' ? 'content' : 'equal';
        this._contentWidthCache = new Map();
        this._sizedForWidth = 0;
        this._rowsBelow = 0;
        this.gridSelectedObject = {};
        this.contextMenuItems = setup.contextMenuOptions;
        this.contextMenuTitle = setup.contextMenuTitle;
        this.loadMoreDataFunction = loadMoreDataFunction;
        this.columnFilters = {};
        this.filteredData = null;

        this.dynamicRowHeight = setup.dynamicRowHeight === true;
        this.rowPadding = typeof setup.rowPadding === 'number' ? setup.rowPadding : themeMetrics.rowPadding;
        this.lineHeightMultiplier = typeof setup.lineHeightMultiplier === 'number' ? setup.lineHeightMultiplier : themeMetrics.lineHeightMultiplier;
        this.totalHeight = 0;
        this._rowHeightCache = new Map();
        this._measureCanvas = null;
        this._measureCtx = null;

        this.rootElement = OpenGrid.findContainer(className);
        this.rootElement.gridInstance = this;
        this.rootElement.classList.add('opengridjs-grid');

        if (typeof data === 'function') {
            data().then(fetchedData => {
                this.originalData = JSON.parse(JSON.stringify(fetchedData));
                if(fetchedData.length > 0) {
                    this.gridColumnNames = Object.keys(fetchedData[0]).map(key => ({headerName: key, field: key}));
                }
                this.initGrid();
                this.generateGridHeader(setup);
                this.processData(fetchedData);
                this.generateGridRows();
                this.addEventListeners(setup);

                setTimeout(() => {
                    this.updateColumnWidths();
                    this.autoResizeColumns();
                    if (this.dynamicRowHeight && this.columnSizing !== 'content') {
                        this.invalidateRowHeightCache();
                        this.rerender();
                    }
                }, 0);
            });
        } else {
            this.originalData = JSON.parse(JSON.stringify(data));
            if(data.length > 0){
                this.gridColumnNames = Object.keys(data[0]).map(key => ({headerName: key, field: key}));
            }
            this.initGrid();
            this.generateGridHeader(setup);
            this.processData(data);
            this.generateGridRows();
            this.addEventListeners(setup);

            setTimeout(() => {
                this.updateColumnWidths();
                this.autoResizeColumns();
                if (this.dynamicRowHeight && this.columnSizing !== 'content') {
                    this.invalidateRowHeightCache();
                    this.rerender();
                }
            }, 0);
        }
    }

    debounce(func, delay) {
        let inDebounce;
        return function() {
            const context = this;
            const args = arguments;
            clearTimeout(inDebounce);
            inDebounce = setTimeout(() => func.apply(context, args), delay);
        };
    }

    generateGUID() {
        return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
            const r = Math.random() * 16 | 0;
            const v = c === 'x' ? r : (r & 0x3 | 0x8);
            return v.toString(16);
        });
    }

    initGrid() {
        this.rootElement.classList.add("opengridjs-grid-container");
        if (this.dynamicRowHeight) {
            this.rootElement.classList.add("opengridjs-dynamic-row-height");
        }
        OpenGrid.THEMES[this.theme].classes.forEach(themeClass => this.rootElement.classList.add(themeClass));
        if (this.columnSizing === 'content') this.rootElement.classList.add('opengridjs-content-sized');
        if (this.autoHeight) this.rootElement.classList.add('opengridjs-auto-height');
        this.rootElement.innerHTML = `
        <div class='opengridjs-grid-additional'></div>
        <div class='opengridjs-grid-header'></div>
        <div class='opengridjs-grid-rows-container'></div>
        <div class='opengridjs-measure' aria-hidden='true'></div>
        ${this.showMoreRows ? "<button type='button' class='opengridjs-more-rows' hidden></button>" : ''}`;
        this._watchWidth();
    }

    _watchWidth() {
        if (this.columnSizing !== 'content' || typeof ResizeObserver !== 'function') return;
        this._resizeObserver = new ResizeObserver(() => {
            const container = this.rootElement.querySelector('.opengridjs-grid-rows-container');
            if (!container || container.clientWidth === this._sizedForWidth) return;
            this._contentWidthCache.clear();
            if (this._fitColumnsToContent()) this._relayout();
        });
        this._resizeObserver.observe(this.rootElement);
    }

    _getMeasureContext() {
        if (this._measureCtx) return this._measureCtx;
        try {
            this._measureCanvas = document.createElement('canvas');
            const ctx = this._measureCanvas.getContext('2d');
            if (ctx) {
                this._measureCtx = ctx;
                return ctx;
            }
        } catch (e) {
        }
        return null;
    }

    processData(data) {
        this.gridData = data.map((dataItem) => {
            if (dataItem.id === undefined || dataItem.id === null || dataItem.id === '') {
                dataItem.id = this.generateGUID();
            }
            return {
                data: dataItem,
                position: 0,
                height: this.gridRowPxSize,
                isRendered: false
            };
        });
        this.sortData();
        this.calculateRowHeights();
        this.buildPositionsArray();
        this.createContextMenu(this.contextMenuItems);
    }

    generateGridHeader(setup, headerDataOverride) {
        const gridHeader = this.rootElement.querySelector(".opengridjs-grid-header");
        gridHeader.setAttribute("data-pos", gridHeader.offsetTop);

        if(!headerDataOverride) {
            const headers = setup.columnHeaderNames == null
                ? (this.gridColumnNames || []).map(columnNames => columnNames.headerName)
                : setup.columnHeaderNames.map(headerName => headerName.columnName);

            const headerData = [];

            const gridItemWidth = 100 / headers.length;
            const gridItemWidthStyle = `width:${gridItemWidth}%`;

            if(setup.columnHeaderNames == null){
                for(let i = 0; i < headers.length; i++){
                    headerData.push({
                        data: headers[i],
                        headerName: headers[i],
                        width: gridItemWidthStyle });
                }
            } else {
                for(let i = 0; i < setup.columnHeaderNames.length; i++){
                    headerData.push({
                        data: setup.columnHeaderNames[i].columnName,
                        headerName: setup.columnHeaderNames[i].columnNameDisplay ?? setup.columnHeaderNames[i].columnName,
                        width: setup.columnHeaderNames[i].columnWidth ? `min-width:${setup.columnHeaderNames[i].columnWidth}` : gridItemWidthStyle,
                        format: setup.columnHeaderNames[i].format,
                        sortValue: setup.columnHeaderNames[i].sortValue,
                        align: OpenGrid.alignOf(setup.columnHeaderNames[i].align),
                        autoresize: setup.columnHeaderNames[i].autoresize !== false,
                    });
                }
            }
            this.headerData = headerData;
        }

        gridHeader.innerHTML = this.headerData.map(header => {
            if (!header || !header.width) {
                console.warn('Invalid header data:', header);
                return '';
            }
            const headerStyle = this.getColumnStyle(header);
            return `<div class='opengridjs-grid-header-item${OpenGrid.alignClass(header)}' draggable="true" data-header='${header.data}' style='${headerStyle}'>
                <span class='opengridjs-header-text'>${header.headerName}</span>
                <span class='opengridjs-header-actions'>
                    <span class='opengridjs-filter-button' data-column='${header.data}' title='Filter'>▼</span>
                    <span class='opengridjs-sort-indicator'></span>
                </span>
                <span class='opengridjs-resize-handle'></span>
            </div>`;
        }).filter(html => html !== '').join('');

        const headerItems = Array.from(gridHeader.getElementsByClassName('opengridjs-grid-header-item'));
        var headerOrder = 0;
        headerItems.forEach(headerItem => {
            const sortDirection = this.headerData.find(x => x.data == headerItem.getAttribute('data-header')).sortDirection;
            if(sortDirection) {
                headerItem.classList.add(sortDirection === 'asc' ? 'opengridjs-sort-asc' : 'opengridjs-sort-desc');
            }

            headerItem.setAttribute('data-order', headerOrder++);
            headerItem.addEventListener('dragstart', e => this.handleDragStart(e));
            headerItem.addEventListener('dragover', e => this.handleDragOver(e));
            headerItem.addEventListener('dragenter', e => this.handleDragEnter(e));
            headerItem.addEventListener('dragleave', e => this.handleDragLeave(e));
            headerItem.addEventListener('drop', e => this.handleDrop(e));
            headerItem.addEventListener('dragend', e => this.handleDragEnd(e));
            
            const resizeHandle = headerItem.querySelector('.opengridjs-resize-handle');
            if(resizeHandle) {
                this.addResizeHandleEvents(resizeHandle, headerItem);
            }
        });
        this._syncHeaderScroll();
    }

    static alignOf(align) {
        return align === 'right' || align === 'center' ? align : null;
    }

    static alignClass(header) {
        return header && header.align ? ` opengridjs-align-${header.align}` : '';
    }

    _syncHeaderScroll() {
        const gridHeader = this.rootElement.querySelector('.opengridjs-grid-header');
        const container = this.rootElement.querySelector('.opengridjs-grid-rows-container');
        if (gridHeader && container && gridHeader.scrollLeft !== container.scrollLeft) {
            gridHeader.scrollLeft = container.scrollLeft;
        }
    }

    handleDragStart(e) {
        this.draggedColumn = e.target.closest('.opengridjs-grid-header-item');
        if (!this.draggedColumn) return;
        
        this.draggedColumn.classList.add('opengridjs-dragging');
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/html', this.draggedColumn.outerHTML);
    }

    handleDragOver(e) {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
    }

    handleDragEnter(e) {
        e.preventDefault();
        const headerItem = e.target.closest('.opengridjs-grid-header-item');
        if (headerItem && headerItem !== this.draggedColumn) {
            headerItem.classList.add('opengridjs-drag-over');
        }
    }

    handleDragLeave(e) {
        const headerItem = e.target.closest('.opengridjs-grid-header-item');
        if (headerItem && !headerItem.contains(e.relatedTarget)) {
            headerItem.classList.remove('opengridjs-drag-over');
        }
    }

    handleDrop(e) {
        e.preventDefault();
        const dropTarget = e.target.closest('.opengridjs-grid-header-item');
        
        if (!dropTarget || !this.draggedColumn || dropTarget === this.draggedColumn) {
            return;
        }

        const draggedIndex = parseInt(this.draggedColumn.getAttribute('data-order'));
        const dropIndex = parseInt(dropTarget.getAttribute('data-order'));

        if (isNaN(draggedIndex) || isNaN(dropIndex) || 
            draggedIndex < 0 || dropIndex < 0 ||
            draggedIndex >= this.headerData.length || dropIndex >= this.headerData.length) {
            return;
        }

        const draggedHeader = this.headerData[draggedIndex];
        this.headerData.splice(draggedIndex, 1);
        this.headerData.splice(dropIndex, 0, draggedHeader);

        this.generateGridHeader(null, this.headerData);
        this.invalidateRowHeightCache();
        this.updateColumnWidths();
        this.rerender();
    }

    handleDragEnd(e) {
        this.rootElement.querySelectorAll('.opengridjs-grid-header-item').forEach(item => {
            item.classList.remove('opengridjs-dragging', 'opengridjs-drag-over');
        });
        this.draggedColumn = null;
    }

    addResizeHandleEvents(resizeHandle, headerItem) {
        let isResizing = false;
        let startX = 0;
        let startWidth = 0;
        let headerIndex = 0;
        let wasResizing = false;

        resizeHandle.addEventListener('mousedown', (e) => {
            e.preventDefault();
            e.stopPropagation();
            
            isResizing = true;
            startX = e.clientX;
            startWidth = headerItem.offsetWidth;
            headerIndex = parseInt(headerItem.getAttribute('data-order'));
            
            headerItem.classList.add('opengridjs-resizing');
            headerItem.setAttribute('draggable', 'false');
            
            document.addEventListener('mousemove', handleMouseMove);
            document.addEventListener('mouseup', handleMouseUp);
        });

        resizeHandle.addEventListener('dblclick', (e) => {
            e.preventDefault();
            e.stopPropagation();
            this.autoResizeColumns();
        });

        const handleMouseMove = (e) => {
            if (!isResizing) return;

            const deltaX = e.clientX - startX;
            const minAllowedWidth = this.headerData[headerIndex].contentMinWidth || 80;
            const newWidth = Math.max(minAllowedWidth, startWidth + deltaX);

            this.headerData[headerIndex].width = `width:${newWidth}px`;
            this.headerData[headerIndex].userSized = true;
            headerItem.style.width = `${newWidth}px`;
            headerItem.style.flexGrow = '0';
            headerItem.style.flexShrink = '0';

            this.updateColumnWidths();
        };

        const handleMouseUp = () => {
            if (!isResizing) return;

            wasResizing = true;
            isResizing = false;
            headerItem.classList.remove('opengridjs-resizing');
            headerItem.setAttribute('draggable', 'true');

            document.removeEventListener('mousemove', handleMouseMove);
            document.removeEventListener('mouseup', handleMouseUp);

            this.invalidateRowHeightCache();
            this.rerender();
            
            setTimeout(() => {
                wasResizing = false;
            }, 10);
        };
        
        headerItem._wasResizing = () => wasResizing;
    }

    updateColumnWidths() {
        this._percentReferenceWidth = 0;
        this.calculateContentMinWidths();
        
        this._applyColumnWidths();
    }

    _applyColumnWidths() {
        const gridRows = this.rootElement.querySelectorAll('.opengridjs-grid-row');
        gridRows.forEach(row => {
            const columnItems = row.querySelectorAll('.opengridjs-grid-column-item');
            columnItems.forEach((item, index) => {
                if (this.headerData[index]) {
                    const columnStyle = this.getColumnStyle(this.headerData[index]);
                    item.style.cssText = columnStyle;
                }
            });
        });
        
        this.updateHeaderWidths();
        this._syncContentWidth();
    }

    static pixelWidth(style) {
        const match = String(style || '').match(/(\d+(?:\.\d+)?)px/);
        return match ? parseFloat(match[1]) : 0;
    }

    _syncContentWidth() {
        if (this.columnSizing !== 'content') return;
        const gridRows = this.rootElement.querySelector('.opengridjs-grid-rows');
        if (!gridRows) return;
        const total = this.headerData.reduce((sum, header) => {
            if (!header) return sum;
            return sum + Math.max(OpenGrid.pixelWidth(header.width), header.contentMinWidth || 0);
        }, 0);
        gridRows.style.minWidth = total ? `${total}px` : '';
    }

    _cellHtml(rowData, header) {
        let value = this._resolveCellValue(rowData, header.data);
        if (header.format && typeof header.format === 'function') {
            try { value = header.format(value, rowData); } catch (e) {}
        }
        return value == null ? '' : String(value);
    }

    _headerActionsWidth(headerItem) {
        const actions = headerItem ? headerItem.querySelector('.opengridjs-header-actions') : null;
        if (!actions) return 0;
        if (window.getComputedStyle(actions).position === 'absolute') return 0;
        return actions.offsetWidth || 50;
    }

    _measureContentWidths() {
        const measurer = this.rootElement.querySelector('.opengridjs-measure');
        const headerItems = this.rootElement.querySelectorAll('.opengridjs-grid-header-item');
        const rows = this.gridData.slice(0, OpenGrid.CONTENT_SAMPLE_ROWS);
        const headWidths = this.headerData.map(() => 0);
        const cells = [];
        this.headerData.forEach((header, index) => {
            if (!header) return;
            cells.push({ html: header.headerName, head: true, store: (max) => { headWidths[index] = max + this._headerActionsWidth(headerItems[index]); } });
        });
        rows.forEach(item => {
            const key = String(item.data.id);
            if (this._contentWidthCache.has(key)) return;
            const widths = {};
            this._contentWidthCache.set(key, widths);
            this.headerData.forEach(header => {
                if (!header) return;
                cells.push({ html: this._cellHtml(item.data, header), store: (max, min) => { widths[header.data] = [max, min]; } });
            });
        });
        this._measureCells(measurer, cells);
        const padding = this.cellPaddingX + 1;
        this.headerData.forEach((header, index) => {
            if (!header) return;
            let max = headWidths[index];
            let min = headWidths[index];
            rows.forEach(item => {
                const widths = this._contentWidthCache.get(String(item.data.id))[header.data];
                if (!widths) return;
                max = Math.max(max, widths[0]);
                min = Math.max(min, widths[1]);
            });
            header.contentMaxWidth = Math.ceil(max) + padding;
            header.contentMinWidth = Math.min(Math.ceil(min) + padding, OpenGrid.CONTENT_MIN_CAP, header.contentMaxWidth);
        });
    }

    _measureCells(measurer, cells) {
        if (!measurer || cells.length === 0) return;
        measurer.innerHTML = cells.map(cell => {
            const kind = cell.head ? 'opengridjs-measure-head' : 'opengridjs-cell-content';
            return `<div class='${kind} opengridjs-measure-max'>${cell.html}</div><div class='${kind} opengridjs-measure-min'>${cell.html}</div>`;
        }).join('');
        const boxes = measurer.children;
        cells.forEach((cell, index) => {
            let max = boxes[index * 2].getBoundingClientRect().width;
            let min = boxes[index * 2 + 1].getBoundingClientRect().width;
            if (!max) {
                const text = this._stripHtml(cell.html);
                max = text.length * 7;
                min = text.split(/\s+/).reduce((longest, word) => Math.max(longest, word.length), 0) * 7;
            }
            cell.store(max, Math.min(min, max));
        });
        measurer.innerHTML = '';
    }

    static fitWidth(column) {
        const wrapped = Math.min(column.max / OpenGrid.CONTENT_FIT_LINES, OpenGrid.CONTENT_FIT_WIDTH);
        return Math.min(column.max, Math.max(column.min, wrapped));
    }

    static scrollWidth(column, room) {
        return Math.min(column.max, Math.max(column.min, Math.min(OpenGrid.CONTENT_SCROLL_WIDTH, room)));
    }

    static distributeWidths(columns, room) {
        if (columns.length === 0) return [];
        const fits = columns.map(column => OpenGrid.fitWidth(column));
        const total = (widths) => widths.reduce((sum, width) => sum + width, 0);
        if (total(fits) > room) return columns.map(column => Math.ceil(OpenGrid.scrollWidth(column, room)));
        const maxes = total(columns.map(column => column.max));
        const capped = (cap) => columns.map((column, index) => Math.min(column.max, Math.max(fits[index], cap)));
        let widths;
        if (maxes <= room) {
            const growers = columns.some(column => column.grow !== false) ? columns.filter(column => column.grow !== false) : columns;
            const growing = growers.reduce((total, column) => total + column.max, 0);
            widths = columns.map(column => {
                if (!growers.includes(column)) return column.max;
                return column.max + (room - maxes) * (growing ? column.max / growing : 1 / growers.length);
            });
        } else {
            let low = 0;
            let high = Math.max(...columns.map(column => column.max));
            for (let step = 0; step < 24; step++) {
                const middle = (low + high) / 2;
                if (total(capped(middle)) > room) high = middle;
                else low = middle;
            }
            widths = capped(low);
        }
        const whole = widths.map(Math.floor);
        const spare = room - total(whole);
        whole[whole.indexOf(Math.max(...whole))] += spare;
        return whole;
    }

    _fitColumnsToContent() {
        if (this.columnSizing !== 'content' || this.headerData.length === 0) return false;
        const container = this.rootElement.querySelector('.opengridjs-grid-rows-container');
        const available = container ? container.clientWidth : 0;
        if (!available) return false;
        this._measureContentWidths();
        const headers = this.headerData.filter(header => header);
        const flexible = headers.filter(header => !header.userSized);
        const taken = headers.filter(header => header.userSized).reduce((total, header) => total + OpenGrid.pixelWidth(header.width), 0);
        const widths = OpenGrid.distributeWidths(
            flexible.map(header => ({ min: header.contentMinWidth, max: header.contentMaxWidth, grow: header.align !== 'right' })),
            Math.max(0, available - taken)
        );
        let changed = false;
        flexible.forEach((header, index) => {
            const width = `width:${widths[index]}px`;
            if (header.width !== width) {
                header.width = width;
                changed = true;
            }
        });
        this._sizedForWidth = available;
        if (!changed) return false;
        this._applyColumnWidths();
        this.invalidateRowHeightCache();
        return true;
    }

    _settleRenderedHeights(items) {
        if (!this.dynamicRowHeight) return false;
        let changed = false;
        items.forEach(item => {
            if (!item.element) return;
            let tallest = 0;
            item.element.querySelectorAll('.opengridjs-cell-content').forEach(content => {
                if (content.offsetHeight > tallest) tallest = content.offsetHeight;
            });
            if (!tallest) return;
            const height = Math.max(this.gridRowPxSize, Math.ceil(tallest + this.rowPadding));
            if (height !== item.height) {
                item.height = height;
                changed = true;
            }
            if (item.data && item.data.id != null) this._rowHeightCache.set(String(item.data.id), height);
        });
        return changed;
    }

    _placeRows(container, gridRows) {
        this.buildPositionsArray();
        gridRows.style.height = `${this.totalHeight}px`;
        this._applyViewportHeight(container);
        this.gridData.forEach(item => {
            if (!item.isRendered || !item.element) return;
            item.element.style.top = `${item.position}px`;
            if (this.dynamicRowHeight) item.element.style.height = `${item.height}px`;
        });
    }

    _applyViewportHeight(container) {
        if (this.autoHeight) {
            const rows = this.totalHeight || 0;
            container.style.height = `${Math.min(rows, this.maxGridHeight)}px`;
            const bar = Math.max(0, container.offsetHeight - container.clientHeight);
            this.gridRowPxVisibleArea = Math.min(rows + bar, this.maxGridHeight);
        }
        container.style.height = `${this.gridRowPxVisibleArea}px`;
    }

    _relayout(depth = 0) {
        const container = this.rootElement.querySelector('.opengridjs-grid-rows-container');
        const gridRows = this.rootElement.querySelector('.opengridjs-grid-rows');
        if (!container || !gridRows) return;
        this.calculateRowHeights();
        this._settleRenderedHeights(this.gridData.filter(item => item.isRendered));
        this._placeRows(container, gridRows);
        this.renderVisible(container, gridRows);
        if (depth < 2 && this._fitColumnsToContent()) this._relayout(depth + 1);
    }

    viewportRows() {
        const total = this.gridData.length;
        if (total === 0) return { total: 0, above: 0, visible: 0, below: 0 };
        const container = this.rootElement.querySelector('.opengridjs-grid-rows-container');
        const scrollTop = container ? container.scrollTop || 0 : 0;
        const height = container && container.clientHeight ? container.clientHeight : this.gridRowPxVisibleArea;
        const above = Math.min(total, this.findFirstVisibleRowIndex(scrollTop));
        const below = Math.max(0, total - 1 - this.findLastVisibleRowIndex(scrollTop + height));
        return { total, above, visible: Math.max(0, total - above - below), below };
    }

    _updateMoreRows() {
        const marker = this.showMoreRows ? this.rootElement.querySelector('.opengridjs-more-rows') : null;
        if (!marker) return;
        const { total, below } = this.viewportRows();
        const grew = total > (this._rowsAtMarker || 0);
        this._rowsAtMarker = total;
        if (below === this._rowsBelow) return;
        this._rowsBelow = below;
        marker.hidden = below === 0;
        marker.textContent = below === 1 ? '1 more row' : `${below} more rows`;
        if (below > 0 && grew) {
            marker.classList.remove('opengridjs-more-rows-added');
            void marker.offsetWidth;
            marker.classList.add('opengridjs-more-rows-added');
        }
    }

    scrollToEnd() {
        const container = this.rootElement.querySelector('.opengridjs-grid-rows-container');
        if (!container) return;
        if (typeof container.scrollTo === 'function') container.scrollTo({ top: container.scrollHeight, behavior: 'smooth' });
        else container.scrollTop = container.scrollHeight;
    }

    calculateContentMinWidths() {
        if (this.columnSizing === 'content') {
            this._measureContentWidths();
            return;
        }
        const visibleRows = this.rootElement.querySelectorAll('.opengridjs-grid-row');
        const headerItems = this.rootElement.querySelectorAll('.opengridjs-grid-header-item');
        
        this.headerData.forEach((header, columnIndex) => {
            let maxContentWidth = 0;
            
            if (headerItems[columnIndex]) {
                const headerText = headerItems[columnIndex].querySelector('.opengridjs-header-text');
                const headerActions = headerItems[columnIndex].querySelector('.opengridjs-header-actions');
                
                if (headerText) {
                    const headerTextWidth = this.measureTextWidth(headerText.textContent, headerText);
                    let headerActionsWidth = 0;
                    
                    if (headerActions) {
                        headerActionsWidth = 50;
                    }
                    
                    const totalHeaderWidth = headerTextWidth + headerActionsWidth + 32;
                    maxContentWidth = Math.max(maxContentWidth, totalHeaderWidth);
                }
            }
            
            if (!this.dynamicRowHeight) {
                const sampleSize = Math.min(10, visibleRows.length);
                for (let i = 0; i < sampleSize; i++) {
                    const row = visibleRows[i];
                    const cell = row.querySelectorAll('.opengridjs-grid-column-item')[columnIndex];
                    if (cell) {
                        const cellWidth = this.measureTextWidth(cell.textContent, cell);
                        const totalCellWidth = cellWidth + 32;
                        maxContentWidth = Math.max(maxContentWidth, totalCellWidth);
                    }
                }
            }
            
            header.contentMinWidth = Math.max(80, maxContentWidth);
        });
    }

    measureTextWidth(text, element) {
        try {
            const context = this._getMeasureContext();
            if (!context) {
                throw new Error('Canvas context not available');
            }

            const styles = window.getComputedStyle(element);
            context.font = `${styles.fontWeight} ${styles.fontSize} ${styles.fontFamily}`;

            const metrics = context.measureText(text || '');
            return Math.ceil(metrics.width);
        } catch (error) {
            return this.estimateTextWidth(text, element);
        }
    }

    measureTextHeight(text, font, cellWidth, lineHeight) {
        const str = text == null ? '' : String(text);
        if (!str.trim()) return lineHeight;

        const usableWidth = Math.max(20, cellWidth);
        const ctx = this._getMeasureContext();

        if (!ctx) {
            const avgCharWidth = 7;
            const charsPerLine = Math.max(1, Math.floor(usableWidth / avgCharWidth));
            const segments = str.split(/\r?\n/);
            let totalLines = 0;
            for (const seg of segments) {
                totalLines += Math.max(1, Math.ceil(seg.length / charsPerLine));
            }
            return totalLines * lineHeight;
        }

        ctx.font = font;

        const segments = str.split(/\r?\n/);
        let totalLines = 0;
        for (const seg of segments) {
            if (!seg) { totalLines += 1; continue; }
            const words = seg.split(/\s+/).filter(Boolean);
            if (words.length === 0) { totalLines += 1; continue; }

            let line = '';
            let lineCount = 1;
            for (const word of words) {
                const candidate = line ? `${line} ${word}` : word;
                if (ctx.measureText(candidate).width > usableWidth && line) {
                    lineCount++;
                    if (ctx.measureText(word).width > usableWidth) {
                        lineCount += Math.max(0, Math.floor(ctx.measureText(word).width / usableWidth));
                    }
                    line = word;
                } else {
                    line = candidate;
                }
            }
            if (line && ctx.measureText(line).width > usableWidth) {
                lineCount += Math.max(0, Math.floor(ctx.measureText(line).width / usableWidth));
            }
            totalLines += lineCount;
        }

        return totalLines * lineHeight;
    }

    _getRowFontMetrics() {
        let font = '400 14px -apple-system, BlinkMacSystemFont, sans-serif';
        let lineHeight = Math.ceil(14 * this.lineHeightMultiplier);

        const sample = this.rootElement.querySelector('.opengridjs-grid-column-item')
            || this.rootElement.querySelector('.opengridjs-grid-header-item');

        if (sample && typeof window !== 'undefined' && window.getComputedStyle) {
            try {
                const styles = window.getComputedStyle(sample);
                const fontWeight = styles.fontWeight || '400';
                const fontSize = styles.fontSize || '14px';
                const fontFamily = styles.fontFamily || 'sans-serif';
                font = `${fontWeight} ${fontSize} ${fontFamily}`;

                const parsedSize = parseFloat(fontSize);
                if (!isNaN(parsedSize) && parsedSize > 0) {
                    lineHeight = Math.ceil(parsedSize * this.lineHeightMultiplier);
                }
            } catch (e) {
            }
        }
        return { font, lineHeight };
    }

    _getColumnPixelWidths() {
        const headerEls = this.rootElement.querySelectorAll('.opengridjs-grid-header-item');
        const widths = [];
        let anyResolved = false;
        this.headerData.forEach((_, i) => {
            const el = headerEls[i];
            const w = el ? el.offsetWidth : 0;
            if (w > 0) { anyResolved = true; }
            widths.push(w);
        });

        if (!anyResolved) {
            const container = this.rootElement.querySelector('.opengridjs-grid-header');
            const containerWidth = (container && container.offsetWidth) || this.rootElement.offsetWidth || 600;
            const fallback = Math.max(60, Math.floor(containerWidth / Math.max(1, this.headerData.length)));
            return this.headerData.map(() => fallback);
        }

        const container = this.rootElement.querySelector('.opengridjs-grid-header');
        const containerWidth = (container && container.offsetWidth) || 600;
        const fallback = Math.max(60, Math.floor(containerWidth / Math.max(1, this.headerData.length)));
        return widths.map(w => (w > 0 ? w : fallback));
    }

    _stripHtml(value) {
        const str = value == null ? '' : String(value);
        if (!/<[^>]*>/.test(str)) return str;
        return str.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
    }

    _resolveCellValue(rowData, field) {
        if (field == null) return undefined;
        if (typeof field === 'string' && field.includes('.')) {
            const keys = field.split('.');
            let cur = rowData;
            for (const k of keys) {
                if (cur == null) return undefined;
                cur = cur[k];
            }
            return cur;
        }
        return rowData ? rowData[field] : undefined;
    }

    calculateRowHeights() {
        if (!this.dynamicRowHeight) {
            this.gridData.forEach(item => {
                item.height = this.gridRowPxSize;
            });
            return;
        }

        const columnWidths = this._getColumnPixelWidths();
        const { font, lineHeight } = this._getRowFontMetrics();
        const horizontalPadding = this.cellPaddingX;

        this.gridData.forEach(item => {
            const cacheKey = item.data && item.data.id != null ? String(item.data.id) : null;
            const cached = cacheKey != null ? this._rowHeightCache.get(cacheKey) : null;
            if (cached != null) {
                item.height = cached;
                return;
            }

            let tallest = 0;
            this.headerData.forEach((header, colIdx) => {
                if (!header) return;
                let value = this._resolveCellValue(item.data, header.data);
                if (value == null || value === '') return;

                if (header.format && typeof header.format === 'function') {
                    try { value = header.format(value, item.data); } catch (e) {}
                }

                const plain = this._stripHtml(value);
                if (!plain) return;

                const cellWidth = Math.max(20, (columnWidths[colIdx] || 120) - horizontalPadding);
                const h = this.measureTextHeight(plain, font, cellWidth, lineHeight);
                if (h > tallest) tallest = h;
            });

            const computed = Math.max(
                this.gridRowPxSize,
                Math.ceil(tallest + this.rowPadding)
            );
            item.height = computed;
            if (cacheKey != null) {
                this._rowHeightCache.set(cacheKey, computed);
            }
        });
    }

    buildPositionsArray() {
        let pos = 0;
        for (let i = 0; i < this.gridData.length; i++) {
            const item = this.gridData[i];
            item.position = pos;
            pos += item.height || this.gridRowPxSize;
        }
        this.totalHeight = pos;
    }

    invalidateRowHeightCache() {
        if (this._rowHeightCache) {
            this._rowHeightCache.clear();
        }
    }

    findFirstVisibleRowIndex(scrollTop) {
        const n = this.gridData.length;
        if (n === 0) return 0;
        let lo = 0;
        let hi = n - 1;
        let result = n;
        while (lo <= hi) {
            const mid = (lo + hi) >> 1;
            const item = this.gridData[mid];
            const end = item.position + (item.height || this.gridRowPxSize);
            if (end > scrollTop) {
                result = mid;
                hi = mid - 1;
            } else {
                lo = mid + 1;
            }
        }
        return result;
    }

    findLastVisibleRowIndex(viewportBottom) {
        const n = this.gridData.length;
        if (n === 0) return -1;
        let lo = 0;
        let hi = n - 1;
        let result = -1;
        while (lo <= hi) {
            const mid = (lo + hi) >> 1;
            const item = this.gridData[mid];
            if (item.position < viewportBottom) {
                result = mid;
                lo = mid + 1;
            } else {
                hi = mid - 1;
            }
        }
        return result;
    }

    estimateTextWidth(text, element) {
        const testElement = document.createElement('span');
        testElement.style.position = 'absolute';
        testElement.style.visibility = 'hidden';
        testElement.style.whiteSpace = 'nowrap';
        testElement.style.pointerEvents = 'none';
        
        if (element && window.getComputedStyle) {
            const styles = window.getComputedStyle(element);
            testElement.style.font = styles.font;
            testElement.style.fontSize = styles.fontSize;
            testElement.style.fontFamily = styles.fontFamily;
            testElement.style.fontWeight = styles.fontWeight;
        } else {
            testElement.style.fontSize = '14px';
            testElement.style.fontFamily = 'Arial, sans-serif';
            testElement.style.fontWeight = 'normal';
        }
        
        testElement.textContent = text || '';
        document.body.appendChild(testElement);
        
        let width = testElement.offsetWidth;
        document.body.removeChild(testElement);
        
        if (width === 0 && text) {
            const avgCharWidth = 7;
            width = (text.length * avgCharWidth);
        }
        
        return width;
    }

    updateHeaderWidths() {
        const headerItems = this.rootElement.querySelectorAll('.opengridjs-grid-header-item');
        headerItems.forEach((headerItem, index) => {
            if (this.headerData[index]) {
                const columnStyle = this.getColumnStyle(this.headerData[index]);
                headerItem.style.cssText = columnStyle;
            }
        });
    }

    resolvePercentWidths(style) {
        if (!style || !style.includes('%')) return style;
        if (!this._percentReferenceWidth) this._percentReferenceWidth = this.rootElement.clientWidth;
        const reference = this._percentReferenceWidth;
        if (!reference) return style;
        return style.replace(/(\d+(?:\.\d+)?)%/g, (match, percent) => `${Math.floor(reference * parseFloat(percent) / 100)}px`);
    }

    getColumnStyle(header) {
        let baseStyle = this.resolvePercentWidths(header.width);
        let minWidthConstraint = '';

        if (header.contentMinWidth) {
            minWidthConstraint = `min-width: ${header.contentMinWidth}px; `;
        }

        if (baseStyle.includes('min-width') || baseStyle.includes('width:')) {
            const pxMatch = baseStyle.match(/(\d+(?:\.\d+)?)px/);
            const explicitPx = pxMatch ? parseFloat(pxMatch[1]) : 0;
            const basisPx = Math.max(explicitPx, header.contentMinWidth || 0);
            const basisDecl = basisPx > 0 ? `flex-basis: ${basisPx}px; ` : '';
            return `${minWidthConstraint}${baseStyle}; ${basisDecl}flex-grow: 0; flex-shrink: 0; box-sizing: border-box;`;
        } else {
            return `${minWidthConstraint}${baseStyle}; box-sizing: border-box;`;
        }
    }

    autoResizeColumns() {
        const gridHeader = this.rootElement.querySelector('.opengridjs-grid-header');
        if (!gridHeader) return;

        if (this.columnSizing === 'content') {
            this.headerData.forEach(header => { if (header) header.userSized = false; });
            if (this._fitColumnsToContent()) this._relayout();
            return;
        }

        const containerWidth = gridHeader.offsetWidth;

        let fixedWidth = 0;
        let autoResizeCount = 0;
        this.headerData.forEach(header => {
            if (header && header.autoresize === false) {
                const headerEl = gridHeader.querySelector(`[data-header='${header.data}']`);
                fixedWidth += headerEl ? headerEl.offsetWidth : 0;
            } else if (header) {
                autoResizeCount++;
            }
        });

        if (autoResizeCount === 0) return;

        const equalWidth = Math.floor((containerWidth - fixedWidth) / autoResizeCount);

        this.headerData.forEach(header => {
            if (header && header.autoresize !== false) {
                header.width = `width:${equalWidth}px`;
            }
        });

        this.generateGridHeader(null, this.headerData);
        this.invalidateRowHeightCache();
        this.rerender();
    }

    generateGridRows() {
        const gridRowsContainer = this.rootElement.querySelector('.opengridjs-grid-rows-container');
        gridRowsContainer.innerHTML = "<div class='opengridjs-grid-rows'></div>";
        this._applyViewportHeight(gridRowsContainer);
        this._syncContentWidth();

        const gridRows = this.rootElement.querySelector(".opengridjs-grid-rows");
        const containerHeight = this.totalHeight || (this.gridRowPxSize * this.gridData.length);
        gridRows.style.height = `${containerHeight}px`;

        this.renderVisible(gridRowsContainer, gridRows);
    }

    rerender() {
        if (this.filteredData) {
            this.processData(this.filteredData);
        } else {
            this.processData(this.gridData.map(x => x.data));
        }
        this.generateGridRows();
        if (this._fitColumnsToContent()) this._relayout();
    }

    renderVisible(gridRowsContainer, gridRows, pass = 0) {
        if (!gridRowsContainer || !gridRows) return;
        if (this.gridData.length === 0) {
            this.createContextMenu(this.contextMenuItems);
            this._updateMoreRows();
            return;
        }

        const scrollTop = gridRowsContainer.scrollTop || 0;
        const viewportBottom = scrollTop + this.gridRowPxVisibleArea;

        let firstIdx = this.findFirstVisibleRowIndex(scrollTop);
        let lastIdx = this.findLastVisibleRowIndex(viewportBottom);

        const buffer = 2;
        firstIdx = Math.max(0, firstIdx - buffer);
        lastIdx = Math.min(this.gridData.length - 1, (lastIdx < 0 ? firstIdx : lastIdx) + buffer);

        for (let i = 0; i < this.gridData.length; i++) {
            const item = this.gridData[i];
            if (item.isRendered && (i < firstIdx || i > lastIdx)) {
                this.removeRow(item);
            }
        }

        const added = [];
        for (let i = firstIdx; i <= lastIdx; i++) {
            const item = this.gridData[i];
            if (!item.isRendered) {
                this.addRow(gridRows, item);
                added.push(item);
            }
        }

        if (pass < 3 && this._settleRenderedHeights(added)) {
            this._placeRows(gridRowsContainer, gridRows);
            this.renderVisible(gridRowsContainer, gridRows, pass + 1);
            return;
        }

        this.createContextMenu(this.contextMenuItems);
        this._updateMoreRows();
    }

    static findContainer(name) {
        if (name && name.nodeType === 1) return name;
        let byClass = null;
        try { byClass = document.querySelector(`.${name}`); } catch (e) {}
        const container = byClass || document.getElementById(name);
        if (!container) {
            throw new Error(`OpenGrid: no element with class or id "${name}" to hold the grid`);
        }
        return container;
    }

    static cellContent(html) {
        return `<div class='opengridjs-cell-content'>${html}</div>`;
    }

    addRow(gridRows, rowItem) {
        rowItem.isRendered = true;
        const rowHeight = rowItem.height || this.gridRowPxSize;
        const rowClassName = `opengridjs-grid-row-${rowItem.position}`;
        const heightStyle = this.dynamicRowHeight ? `height:${rowHeight}px; ` : '';
        gridRows.insertAdjacentHTML('beforeend', `<div data-id='${rowItem.data.id}' class='opengridjs-grid-row ${rowClassName}' style='${heightStyle}top:${rowItem.position}px'></div>`);
        const gridRow = gridRows.lastElementChild;
        rowItem.element = gridRow;

        gridRow.innerHTML = this.headerData.map(header => {
            let found = '&nbsp;';

            if(header.data.includes('.')){
                const keys = header.data.split('.');
                found = rowItem.data;
                keys.forEach(key => {
                    found = found[key];
                });
            }else{
                found = rowItem.data[header.data] ?? '&nbsp;';
            }

            var formatter = header.format;

            if (formatter) {
                found = formatter(found, rowItem.data);
            }

            const columnStyle = this.getColumnStyle(header);
            return `<div class='opengridjs-grid-column-item${OpenGrid.alignClass(header)}' style='${columnStyle}'>${OpenGrid.cellContent(found)}</div>`;
        }).join('');
    }

    removeRow(rowItem) {
        rowItem.isRendered = false;
        const rowClassName = `opengridjs-grid-row-${rowItem.position}`;
        const found = rowItem.element || this.rootElement.querySelector(`.${rowClassName}`);
        if (found) {
            found.remove();
        }
        rowItem.element = null;
    }

    addEventListeners(setup) {
        const gridRowsContainer = this.rootElement.querySelector('.opengridjs-grid-rows-container');
        const debouncedLoadMore = this.debounce(() => {
            if (this.isNearBottom(gridRowsContainer) && this.canLoadMoreData && !this.isLoadingMoreData) {
                this.isLoadingMoreData = true;
                this.loadMoreDataFunction(() => {
                    this.isLoadingMoreData = false;
                });
            }
        }, 300);
        gridRowsContainer.addEventListener('scroll', debouncedLoadMore);
        gridRowsContainer.addEventListener('scroll', () => {
            this._syncHeaderScroll();
            this.renderVisible(gridRowsContainer, this.rootElement.querySelector('.opengridjs-grid-rows'));
            this.closeContextMenu()

            if (this.isNearBottom(gridRowsContainer) && this.canLoadMoreData && this.loadMoreDataFunction) {
                this.loadMoreDataFunction();
            }
        });
        this.addHeaderActions();
        const moreRows = this.rootElement.querySelector('.opengridjs-more-rows');
        if (moreRows) moreRows.addEventListener('click', () => this.scrollToEnd());
    }

    addHeaderActions() {
        const gridHeader = this.rootElement.querySelector(".opengridjs-grid-header");
        gridHeader.addEventListener('click', e => {
            if (e.target.classList.contains('opengridjs-filter-button')) {
                e.stopPropagation();
                this.toggleFilterMenu(e.target);
                return;
            }
            
            const headerItem = e.target.closest('.opengridjs-grid-header-item');
            if (headerItem && headerItem._wasResizing && headerItem._wasResizing()) {
                return;
            }
            
            const header = e.target.getAttribute("data-header") || e.target.closest('.opengridjs-grid-header-item')?.getAttribute("data-header");
            const headerData = this.headerData.find(x => x.data == header);

            if(headerData) {
                headerData.sortDirection = headerData.sortDirection == null || headerData.sortDirection == 'desc' ? 'asc' : 'desc';
                const sortDirection = headerData.sortDirection;

                this.sortState = {
                    header: header,
                    sortDirection: sortDirection
                };

                const headerElements = Array.from(gridHeader.getElementsByClassName('opengridjs-grid-header-item'));
                headerElements.forEach(headerElement => {
                    headerElement.classList.remove('opengridjs-sort-asc', 'opengridjs-sort-desc');
                    if (headerElement.getAttribute('data-header') === header) {
                        headerElement.classList.add(sortDirection === 'asc' ? 'opengridjs-sort-asc' : 'opengridjs-sort-desc');
                    }
                });

                if (Object.keys(this.columnFilters).length > 0) {
                    this.applyAllFilters();
                } else {
                    this.sortData();
                    this.rerender();
                }
                this.closeContextMenu()
            }
        });

        gridHeader.addEventListener('contextmenu', e => {
            const headerItem = e.target.closest('.opengridjs-grid-header-item');
            if (headerItem) {
                e.preventDefault();
                e.stopPropagation();
                
                const column = headerItem.getAttribute('data-header');
                if (column) {
                    const filterButton = headerItem.querySelector('.opengridjs-filter-button');
                    if (filterButton) {
                        this.toggleFilterMenu(filterButton);
                    }
                }
            }
        });
    }

    sortData() {
        if (!this.sortState.header) return;

        const sortHeader = this.headerData.find(header => header && header.data == this.sortState.header);
        const sortValue = sortHeader && typeof sortHeader.sortValue === 'function' ? sortHeader.sortValue : null;
        const keyOf = (item) => {
            const value = item.data[this.sortState.header];
            return sortValue ? sortValue(value, item.data) : value;
        };

        this.gridData.sort((a, b) => {
            a = keyOf(a);
            b = keyOf(b);

            if (a == null) return b == null ? 0 : -1;
            if (b == null) return 1;

            if (this.sortState.sortDirection == 'asc') return a > b ? 1 : (a < b ? -1 : 0);
            if (this.sortState.sortDirection == 'desc') return a > b ? -1 : (a < b ? 1 : 0);
        });

        this.gridData.forEach((item) => {
            item.isRendered = false;
        });
    }
    searchFilter(term) {
        const filteredData = this.originalData.filter(row => {
            return Object.values(row).some(value =>
                value.toString().toLowerCase().includes(term.toString().toLowerCase())
            );
        });
        this.processData(filteredData);
        this.rerender();
    }

    reset() {
        this.processData(this.originalData);
        this.rerender();
    }

    createContextMenu(options) {
        if (!options) {
            options = [
                { 
                    actionName: 'Copy Row', 
                    actionFunctionName: 'copyRow', 
                    className: 'opengridjs-copy-row',
                    isBuiltIn: true
                },
                { 
                    actionName: 'Export to CSV', 
                    actionFunctionName: 'exportToCSV', 
                    className: 'opengridjs-export-csv',
                    isBuiltIn: true
                }
            ];
        }

        if (options) {
            const gridRows = this.rootElement.querySelectorAll('.opengridjs-grid-row');
            gridRows.forEach(gridRow => {
                if (gridRow.getAttribute('data-has-context-menu') === 'true' || gridRow._openGridMenuBound) {
                    return;
                }
                gridRow._openGridMenuBound = true;

                gridRow.addEventListener('contextmenu', e => {
                    e.preventDefault();
                    this.closeContextMenu();
                    gridRow.classList.add('opengridjs-selected-grid-row');
                    gridRow.setAttribute('data-has-context-menu', 'true');

                    const id = gridRow.getAttribute("data-id");

                    if(id === "undefined") {
                        console.error("No Id detected in the selected row");
                        return;
                    }

                    this.gridSelectedObject = this.gridData.find(x => x.data.id.toString() === id).data;

                    const title = this.contextMenuTitle ?? "Actions";
                    
                    const gridRect = this.rootElement.getBoundingClientRect();
                    const left = `${e.clientX - gridRect.left}px`;
                    const top = `${e.clientY - gridRect.top}px`;
                    
                    const heading = title === '' ? '' : `<div class="opengridjs-title">${title}</div><hr/>`;
                    const spacer = title === '' ? '' : '<br/>&nbsp;';
                    const selections = `
                <div class="opengridjs-contextMenu" style="left:${left}; top: ${top}">
                    ${heading}
                    ${options.map((option, index) => `<button data-id="${id}" data-index="${index}" class="opengridjs-context-menu-button ${option.className || ''} opengridjs-btn" data-action="${option.actionFunctionName}" data-built-in="${option.isBuiltIn || false}">${option.actionName}</button>`).join('')}
                    ${spacer}
                </div>`;

                    this.rootElement.querySelector('.opengridjs-grid-additional').innerHTML += selections;

                    this.rootElement.querySelectorAll('.opengridjs-context-menu-button').forEach(button => {
                        button.addEventListener('click', (event) => {
                            const actionFunctionName = event.target.getAttribute('data-action');
                            const isBuiltIn = event.target.getAttribute('data-built-in') === 'true';
                            const option = options[Number(event.target.getAttribute('data-index'))];

                            if (option && typeof option.action === 'function') {
                                option.action(this.gridSelectedObject, this);
                            } else if (isBuiltIn) {
                                if (actionFunctionName === 'copyRow') {
                                    this.copyRow(this.gridSelectedObject);
                                } else if (actionFunctionName === 'exportToCSV') {
                                    this.exportToCSV();
                                } else if (typeof this[actionFunctionName] === 'function') {
                                    this[actionFunctionName](this.gridSelectedObject);
                                }
                            } else {
                                if (window[actionFunctionName]) {
                                    window[actionFunctionName](this.gridSelectedObject);
                                }
                            }
                            this.closeContextMenu();
                        });
                    });
                });

                gridRow.addEventListener('click', () => this.closeContextMenu());
            });
        }
    }

    copyRow(rowData) {
        try {
            const formattedData = Object.entries(rowData)
                .map(([key, value]) => `${key}: ${value}`)
                .join('\n');
            
            if (navigator.clipboard && window.isSecureContext) {
                navigator.clipboard.writeText(formattedData).then(() => {
                    console.log('Row data copied to clipboard');
                }).catch(err => {
                    console.error('Failed to copy to clipboard:', err);
                    this.fallbackCopyToClipboard(formattedData);
                });
            } else {
                this.fallbackCopyToClipboard(formattedData);
            }
        } catch (error) {
            console.error('Error copying row data:', error);
        }
    }

    fallbackCopyToClipboard(text) {
        const textArea = document.createElement('textarea');
        textArea.value = text;
        textArea.style.position = 'fixed';
        textArea.style.left = '-999999px';
        textArea.style.top = '-999999px';
        document.body.appendChild(textArea);
        
        try {
            textArea.focus();
            textArea.select();
            document.execCommand('copy');
            console.log('Row data copied to clipboard (fallback)');
        } catch (err) {
            console.error('Fallback copy failed:', err);
        } finally {
            document.body.removeChild(textArea);
        }
    }

    exportToCSV() {
        const items = this.gridData.map(x => x.data);
        const replacer = (key, value) => value === null ? '' : value;
        const header = Object.keys(items[0]);
        let csv = items.map(row => header.map(fieldName => JSON.stringify(row[fieldName], replacer)).join(','));
        csv.unshift(header.join(','));
        csv = csv.join('\r\n');

        const csvBlob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const csvUrl = URL.createObjectURL(csvBlob);
        const link = document.createElement('a');
        link.href = csvUrl;
        link.setAttribute('download', 'export.csv');
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }

    closeContextMenu(action) {
        this.rootElement.querySelectorAll('.opengridjs-contextMenu').forEach(item => item.remove());
        this.rootElement.querySelectorAll('.opengridjs-selected-grid-row').forEach(item => item.classList.remove('opengridjs-selected-grid-row'));
        if (action) {
            action(this.gridSelectedObject);
        }
    }

    isNearBottom(container) {
        var result = container.scrollHeight == container.scrollTop + this.gridRowPxVisibleArea + 4;
        if(result && !this.loadedAtGridHeight.includes(container.scrollTop)) {
            this.loadedAtGridHeight.push(container.scrollTop);
            return true;
        }
        return false;
    }

    appendData(newData) {
        if (typeof newData === 'function') {
            newData().then(fetchedData => {
                if (fetchedData && fetchedData.length > 0) {
                    this.originalData = [...this.originalData, ...fetchedData];
                    this.processData(this.originalData);
                    this.rerender();
                } else {
                    this.canLoadMoreData = false;
                }
            });
        } else {
            if (newData && newData.length > 0) {
                this.originalData = [...this.originalData, ...newData];
                if (this._canAppendInPlace()) {
                    this._appendRows(newData);
                } else {
                    this.processData(this.originalData);
                    this.rerender();
                }
            } else {
                this.canLoadMoreData = false;
            }
        }
    }

    _canAppendInPlace() {
        const sorted = !!(this.sortState && this.sortState.header);
        const filtered = !!this.filteredData || Object.keys(this.columnFilters).length > 0;
        return !sorted && !filtered && !!this.rootElement.querySelector('.opengridjs-grid-rows');
    }

    _appendRows(rows) {
        rows.forEach(dataItem => {
            if (dataItem.id === undefined || dataItem.id === null || dataItem.id === '') {
                dataItem.id = this.generateGUID();
            }
            this.gridData.push({ data: dataItem, position: 0, height: this.gridRowPxSize, isRendered: false });
        });
        this._fitColumnsToContent();
        this._relayout();
    }

    updateData(newData) {
        this.invalidateRowHeightCache();
        this._contentWidthCache.clear();
        if (typeof newData === 'function') {
            newData().then(fetchedData => {
                this.originalData = fetchedData;
                this.processData(this.originalData);
                this.rerender();
            });
        } else {
            this.originalData = newData;
            this.processData(this.originalData);
            this.rerender();
        }
    }

    updateRecordData(newData, options = {}) {
        const { 
            animate = true, 
            preservePosition = true,
            highlightDuration = 2000,
            redraw = false
        } = options;

        const recordsToUpdate = Array.isArray(newData) ? newData : [newData];
        
        recordsToUpdate.forEach(newRecord => {
            if (!newRecord.id) {
                console.warn('Record update requires an id field:', newRecord);
                return;
            }

            const existingIndex = this.originalData.findIndex(item => item.id.toString() === newRecord.id.toString());
            
            if (existingIndex !== -1) {
                const oldRecord = this.originalData[existingIndex];
                
                const changedFields = {};
                Object.keys(newRecord).forEach(key => {
                    if (oldRecord[key] !== newRecord[key]) {
                        changedFields[key] = {
                            oldValue: oldRecord[key],
                            newValue: newRecord[key],
                            isNumeric: !isNaN(oldRecord[key]) && !isNaN(newRecord[key])
                        };
                    }
                });

                this.originalData[existingIndex] = { ...oldRecord, ...newRecord };

                const gridItem = this.gridData.find(item => item.data && item.data.id != null && item.data.id.toString() === newRecord.id.toString());
                if (gridItem) gridItem.data = this.originalData[existingIndex];
                this._contentWidthCache.delete(String(newRecord.id));

                if (this._rowHeightCache && newRecord.id != null) {
                    this._rowHeightCache.delete(String(newRecord.id));
                }

                if (this.filteredData) {
                    const filteredIndex = this.filteredData.findIndex(item => item.id.toString() === newRecord.id.toString());
                    if (filteredIndex !== -1) {
                        this.filteredData[filteredIndex] = { ...this.filteredData[filteredIndex], ...newRecord };
                    }
                }

                if (preservePosition) {
                    this.updateRecordVisually(newRecord.id, newRecord, changedFields, animate, highlightDuration, redraw);
                    if (this.dynamicRowHeight || this.columnSizing === 'content') {
                        this._fitColumnsToContent();
                        this._relayout();
                    }
                } else {
                    if (this.filteredData) {
                        this.processData(this.filteredData);
                    } else {
                        this.processData(this.originalData);
                    }
                    this.rerender();
                }
            } else {
                console.warn('Record with id not found for update:', newRecord.id);
            }
        });
    }

    updateRecordVisually(recordId, newData, changedFields, animate, highlightDuration, redraw = false) {
        const rowElement = this.rootElement.querySelector(`[data-id="${recordId}"]`);
        
        if (!rowElement) {
            return;
        }

        const columnItems = rowElement.querySelectorAll('.opengridjs-grid-column-item');
        
        columnItems.forEach((columnItem, index) => {
            if (index >= this.headerData.length) return;
            
            const headerInfo = this.headerData[index];
            const fieldName = headerInfo.data;
            
            if (changedFields[fieldName] || redraw) {
                const change = changedFields[fieldName];
                const rowData = (this.originalData || []).find(item => item && item.id != null && item.id.toString() === recordId.toString()) || newData;
                let displayValue = change ? newData[fieldName] : this._resolveCellValue(rowData, fieldName);
                
                if (headerInfo.format && typeof headerInfo.format === 'function') {
                    displayValue = headerInfo.format(displayValue, rowData);
                }
                
                columnItem.innerHTML = OpenGrid.cellContent(displayValue || '&nbsp;');
                
                if (animate && change) {
                    this.animateFieldChange(columnItem, change, highlightDuration);
                }
            }
        });
    }

    animateFieldChange(element, change, duration) {
        element.classList.remove('opengridjs-field-updated', 'opengridjs-field-increased', 'opengridjs-field-decreased');
        
        if (change.isNumeric) {
            const oldNum = parseFloat(change.oldValue);
            const newNum = parseFloat(change.newValue);
            
            if (newNum > oldNum) {
                element.classList.add('opengridjs-field-increased');
            } else if (newNum < oldNum) {
                element.classList.add('opengridjs-field-decreased');
            } else {
                element.classList.add('opengridjs-field-updated');
            }
        } else {
            element.classList.add('opengridjs-field-updated');
        }
        
        setTimeout(() => {
            element.classList.remove('opengridjs-field-updated', 'opengridjs-field-increased', 'opengridjs-field-decreased');
        }, duration);
    }

    stopLoadingMoreData() {
        this.canLoadMoreData = false;
    }

    toggleFilterMenu(filterButton) {
        const column = filterButton.getAttribute('data-column');
        const existingMenu = this.rootElement.querySelector('.opengridjs-filter-menu');
        
        if (existingMenu && existingMenu.getAttribute('data-column') === column) {
            existingMenu.remove();
            return;
        }
        
        if (existingMenu) {
            existingMenu.remove();
        }
        
        this.showFilterMenu(filterButton, column);
    }

    showFilterMenu(filterButton, column) {
        const uniqueValues = this.getUniqueColumnValues(column);
        
        const currentFilter = this.columnFilters[column] || new Set(uniqueValues);
        
        const filterMenu = document.createElement('div');
        filterMenu.className = 'opengridjs-filter-menu';
        filterMenu.setAttribute('data-column', column);
        
        const headerItem = filterButton.closest('.opengridjs-grid-header-item');
        const headerItemRect = headerItem.getBoundingClientRect();
        const gridRect = this.rootElement.getBoundingClientRect();
        
        const headerCenter = headerItemRect.left + (headerItemRect.width / 2) - gridRect.left;
        const menuWidth = 250;
        const leftPosition = Math.max(0, Math.min(headerCenter - (menuWidth / 2), gridRect.width - menuWidth));
        
        filterMenu.style.position = 'absolute';
        filterMenu.style.left = `${leftPosition}px`;
        filterMenu.style.top = `${headerItemRect.bottom - gridRect.top}px`;
        filterMenu.style.zIndex = '1000';
        
        let menuContent = `
            <div class="opengridjs-filter-menu-header">
                <button class="opengridjs-filter-select-all">Select All</button>
                <button class="opengridjs-filter-clear-all">Clear All</button>
            </div>
            <div class="opengridjs-filter-search">
                <input type="text" placeholder="Search..." class="opengridjs-filter-search-input">
            </div>
            <div class="opengridjs-filter-options">`;
        
        uniqueValues.forEach(value => {
            const displayText = value === null || value === undefined ? '' : this._stripHtml(String(value));
            const displayValue = displayText === '' ? '(Empty)' : displayText;
            const isChecked = currentFilter.has(value);
            menuContent += `
                <label class="opengridjs-filter-option">
                    <input type="checkbox" value="${this.escapeHtml(String(value))}" ${isChecked ? 'checked' : ''}>
                    <span>${this.escapeHtml(String(displayValue))}</span>
                </label>`;
        });
        
        menuContent += `
            </div>
            <div class="opengridjs-filter-menu-footer">
                <button class="opengridjs-filter-apply">Apply</button>
                <button class="opengridjs-filter-cancel">Cancel</button>
            </div>`;
        
        filterMenu.innerHTML = menuContent;
        
        this.rootElement.querySelector('.opengridjs-grid-additional').appendChild(filterMenu);
        
        this.attachFilterMenuEvents(filterMenu, column, uniqueValues);
        
        setTimeout(() => {
            document.addEventListener('click', this.closeFilterMenuOnClickOutside);
        }, 0);
    }

    attachFilterMenuEvents(filterMenu, column, uniqueValues) {
        filterMenu.querySelector('.opengridjs-filter-select-all').addEventListener('click', () => {
            filterMenu.querySelectorAll('.opengridjs-filter-option input').forEach(checkbox => {
                checkbox.checked = true;
            });
        });
        
        filterMenu.querySelector('.opengridjs-filter-clear-all').addEventListener('click', () => {
            filterMenu.querySelectorAll('.opengridjs-filter-option input').forEach(checkbox => {
                checkbox.checked = false;
            });
        });
        
        const searchInput = filterMenu.querySelector('.opengridjs-filter-search-input');
        searchInput.addEventListener('input', (e) => {
            const searchTerm = e.target.value.toLowerCase();
            filterMenu.querySelectorAll('.opengridjs-filter-option').forEach(option => {
                const text = option.querySelector('span').textContent.toLowerCase();
                option.style.display = text.includes(searchTerm) ? 'flex' : 'none';
            });
        });
        
        filterMenu.querySelector('.opengridjs-filter-apply').addEventListener('click', () => {
            const selectedValues = new Set();
            filterMenu.querySelectorAll('.opengridjs-filter-option input:checked').forEach(checkbox => {
                const value = checkbox.value;
                const originalValue = uniqueValues.find(v => String(v) === value);
                selectedValues.add(originalValue);
            });
            
            this.applyColumnFilter(column, selectedValues);
            filterMenu.remove();
            document.removeEventListener('click', this.closeFilterMenuOnClickOutside);
        });
        
        filterMenu.querySelector('.opengridjs-filter-cancel').addEventListener('click', () => {
            filterMenu.remove();
            document.removeEventListener('click', this.closeFilterMenuOnClickOutside);
        });
    }

    closeFilterMenuOnClickOutside = (e) => {
        const filterMenu = this.rootElement.querySelector('.opengridjs-filter-menu');
        if (filterMenu && e.target && !filterMenu.contains(e.target) &&
            !(e.target.classList && e.target.classList.contains('opengridjs-filter-button'))) {
            filterMenu.remove();
            document.removeEventListener('click', this.closeFilterMenuOnClickOutside);
        }
    }

    getUniqueColumnValues(column) {
        const values = new Set();
        const dataToUse = this.originalData || this.gridData.map(item => item.data);
        
        dataToUse.forEach(row => {
            let value = row[column];
            values.add(value);
        });
        
        return Array.from(values).sort((a, b) => {
            if (a === null || a === undefined) return 1;
            if (b === null || b === undefined) return -1;
            if (typeof a === 'string' && typeof b === 'string') {
                return a.localeCompare(b);
            }
            return a > b ? 1 : a < b ? -1 : 0;
        });
    }

    applyColumnFilter(column, selectedValues) {
        if (selectedValues.size === this.getUniqueColumnValues(column).length) {
            delete this.columnFilters[column];
        } else {
            this.columnFilters[column] = selectedValues;
        }
        
        this.applyAllFilters();
        
        this.updateFilterIndicators();
    }

    applyAllFilters() {
        let filteredData = [...this.originalData];
        
        Object.keys(this.columnFilters).forEach(column => {
            const allowedValues = this.columnFilters[column];
            filteredData = filteredData.filter(row => {
                return allowedValues.has(row[column]);
            });
        });
        
        this.filteredData = filteredData;
        this.processData(filteredData);
        if (this.sortState && this.sortState.header) {
            this.sortData();
        }
        this.rerender();
    }

    updateFilterIndicators() {
        const headerItems = this.rootElement.querySelectorAll('.opengridjs-grid-header-item');
        headerItems.forEach(headerItem => {
            const column = headerItem.getAttribute('data-header');
            const filterButton = headerItem.querySelector('.opengridjs-filter-button');
            
            if (filterButton) {
                if (this.columnFilters[column] && this.columnFilters[column].size > 0) {
                    filterButton.classList.add('opengridjs-filter-active');
                } else {
                    filterButton.classList.remove('opengridjs-filter-active');
                }
            }
        });
    }

    clearAllFilters() {
        this.columnFilters = {};
        this.filteredData = null;
        this.processData(this.originalData);
        if (this.sortState && this.sortState.header) {
            this.sortData();
        }
        this.rerender();
        this.updateFilterIndicators();
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = OpenGrid;
}
