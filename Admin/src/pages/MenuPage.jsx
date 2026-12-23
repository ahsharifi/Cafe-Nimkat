import { useEffect, useMemo, useRef, useState } from 'react';
import Sortable from 'sortablejs';
import Icon from '../components/Icons';
import { formatMoney, toFaNum } from '../utils/format';

export default function MenuPage({ categories, selectedCatId, setSelectedCatId, onAddCategory, onEditCategory, onDeleteCategory, onAddItem, onEditItem, onDeleteItem, onReorderItems }) {
  const [search, setSearch] = useState('');
  const listRef = useRef(null);
  const sortableRef = useRef(null);

  const selectedCategory = useMemo(() => {
    if (!categories.length) return null;
    return categories.find(c => c.id === selectedCatId) || categories[0];
  }, [categories, selectedCatId]);

  const items = useMemo(() => {
    const raw = (selectedCategory?.items || []).slice().sort((a, b) => (a.sort_order - b.sort_order) || (a.id - b.id));
    const q = search.trim().toLowerCase();
    if (!q) return raw;
    return raw.filter(i => String(i.title || '').toLowerCase().includes(q));
  }, [selectedCategory, search]);

  useEffect(() => {
    const node = listRef.current;
    if (sortableRef.current) {
      try { sortableRef.current.destroy(); } catch { /* ignore */ }
      sortableRef.current = null;
    }
    if (!node || search.trim() || !selectedCategory || items.length < 2) return;
    sortableRef.current = Sortable.create(node, {
      animation: 180,
      handle: '.drag-handle',
      ghostClass: 'sortable-ghost',
      chosenClass: 'sortable-chosen',
      onEnd: () => {
        const ids = Array.from(node.querySelectorAll('.menu-item-row')).map(el => Number(el.dataset.itemId));
        onReorderItems(selectedCategory.id, ids);
      },
    });
    return () => {
      try { sortableRef.current?.destroy(); } catch { /* ignore */ }
      sortableRef.current = null;
    };
  }, [selectedCategory?.id, items.length, search, onReorderItems]);

  return (
    <section className="page active" id="page-menu">
      <div className="page-top">
        <div>
          <p className="page-subtitle">دسته‌بندی‌ها و آیتم‌های منو را مدیریت و مرتب‌سازی کنید</p>
        </div>
        <div className="row" style={{ gap: '10px', flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-ghost" id="addCategoryBtn" onClick={() => onAddCategory()}>
            <Icon n="plus" size={16} />
            <span>دسته‌بندی جدید</span>
          </button>
          <button type="button" className="btn btn-primary" id="addMenuItemBtn" disabled={!selectedCategory} onClick={() => selectedCategory && onAddItem(selectedCategory.id)}>
            <Icon n="plus" size={16} />
            <span>افزودن آیتم</span>
          </button>
        </div>
      </div>

      <div className="menu-layout">
        <div className="card menu-categories-card">
          <div className="card-header">
            <div>
              <h3 className="section-title">دسته‌بندی‌ها</h3>
              <p className="section-sub">برای مشاهده آیتم‌ها یک دسته را انتخاب کنید</p>
            </div>
          </div>
          <div className="category-list" id="categoryList">
            {categories.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon"><Icon n="menu" size={28} /></div>
                <h4>هنوز دسته‌بندی‌ای ندارید</h4>
                <p>برای شروع، یک دسته‌بندی جدید اضافه کنید.</p>
              </div>
            ) : categories.map(cat => {
              const active = selectedCategory?.id === cat.id ? 'active' : '';
              const count = (cat.items || []).length;
              const thumb = cat.image_url
                ? <img className="category-thumb" src={cat.image_url} alt={cat.title} />
                : <div className="category-thumb placeholder"><Icon n="menu" /></div>;
              return (
                <div key={cat.id} className={`category-item ${active}`} data-cat-id={cat.id} onClick={() => setSelectedCatId(cat.id)}>
                  {thumb}
                  <div className="category-info">
                    <p className="category-name">{cat.title}</p>
                    <div className="category-count">{toFaNum(count)} آیتم</div>
                  </div>
                  <div className="category-actions" onClick={e => e.stopPropagation()}>
                    <button type="button" className="btn-icon" data-action="edit-category" data-id={cat.id} title="ویرایش" onClick={() => onEditCategory(cat)}><Icon n="edit" size={16} /></button>
                    <button type="button" className="btn-icon danger" data-action="delete-category" data-id={cat.id} title="حذف" onClick={() => onDeleteCategory(cat)}><Icon n="trash" size={16} /></button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="card menu-items-card">
          <div className="card-header">
            <div className="menu-items-header">
              <div className="menu-items-heading">
                <h3 className="section-title" id="menuItemsTitle">{selectedCategory ? `آیتم‌های «${selectedCategory.title}»` : 'آیتم‌های منو'}</h3>
                <p className="section-sub" id="menuItemsSub">{selectedCategory ? 'ترتیب نمایش آیتم‌ها را با کشیدن و رها کردن تنظیم کنید.' : 'یک دسته‌بندی انتخاب کنید.'}</p>
              </div>
              <div className="menu-items-meta">
                <span className="badge badge-neutral" id="menuItemsCount">{toFaNum(items.length)} آیتم</span>
              </div>
            </div>
          </div>
          <div className="menu-items-toolbar">
            <div className="search-wrap" style={{ maxWidth: 320 }}>
              <span className="search-icon"><Icon n="search" /></span>
              <input type="text" className="input search-input" id="menuItemSearch" placeholder="جستجو در آیتم‌ها..." value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            <div className="drag-hint">
              <Icon n="grip" size={16} />
              <span>برای تغییر ترتیب، آیتم را بکشید</span>
            </div>
          </div>
          <div className="menu-items-list" id="menuItemsList" ref={listRef}>
            {!selectedCategory ? (
              <div className="empty-state">
                <div className="empty-icon"><Icon n="utensilsCross" size={28} /></div>
                <h4>دسته‌بندی‌ای انتخاب نشده است</h4>
                <p>ابتدا یک دسته‌بندی بسازید یا انتخاب کنید.</p>
              </div>
            ) : items.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon"><Icon n="plus" size={28} /></div>
                <h4>{search.trim() ? 'آیتمی پیدا نشد' : 'هنوز آیتمی در این دسته نیست'}</h4>
                <p>{search.trim() ? 'عبارت جستجو را تغییر دهید.' : 'با دکمه «افزودن آیتم» اولین آیتم این دسته را بسازید.'}</p>
              </div>
            ) : items.map((item, index) => (
              <div className="menu-item-row" key={item.id} data-item-id={item.id}>
                <div className="drag-handle" title="بکشید برای جابجایی"><Icon n="grip" size={16} /></div>
                <div className="menu-item-order">{toFaNum(index + 1)}</div>
                <div className="menu-item-info">
                  <p className="menu-item-name">{item.title}</p>
                  <div className="menu-item-desc">بدون توضیح</div>
                </div>
                <div className="menu-item-price">{formatMoney(item.price)} تومان</div>
                <div className="menu-item-actions">
                  <button type="button" className="btn-icon" data-action="edit-menu-item" data-id={item.id} title="ویرایش" onClick={() => onEditItem(item)}><Icon n="edit" size={16} /></button>
                  <button type="button" className="btn-icon danger" data-action="delete-menu-item" data-id={item.id} title="حذف" onClick={() => onDeleteItem(item)}><Icon n="trash" size={16} /></button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
