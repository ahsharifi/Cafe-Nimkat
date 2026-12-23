import { useEffect, useRef } from 'react';
import Chart from 'chart.js/auto';
import { formatMoney, toFaNum } from '../utils/format';

function buildConfig(trend, type) {
  const labels = (trend || []).map(d => d.day);
  const income = (trend || []).map(d => Number(d.value) || 0);
  const gridColor = '#ECEAE6';
  const tickColor = '#7A8481';
  const fontFamily = "'Vazirmatn', sans-serif";

  const tooltip = {
    rtl: true,
    textDirection: 'rtl',
    backgroundColor: '#2F3A38',
    padding: 10,
    cornerRadius: 8,
    titleFont: { family: fontFamily, weight: '600', size: 12 },
    bodyFont: { family: fontFamily, size: 12 },
    callbacks: {
      label: ctx => ` ${ctx.dataset.label}: ${formatMoney(ctx.parsed.y || 0)} تومان`,
    },
  };

  const yScale = {
    grid: { color: gridColor, drawBorder: false },
    ticks: {
      color: tickColor,
      font: { family: fontFamily, size: 11 },
      padding: 10,
      callback(value) {
        if (value === 0) return '۰';
        if (Math.abs(value) >= 1000000) return toFaNum((value / 1000000).toFixed(1).replace(/\.0$/, '')) + ' م';
        if (Math.abs(value) >= 1000) return toFaNum(Math.round(value / 1000)) + ' ه';
        return toFaNum(value);
      },
    },
    border: { display: false },
  };
  const xScale = {
    grid: { display: false },
    ticks: { color: tickColor, font: { family: fontFamily, size: 11 } },
    border: { display: false },
  };

  if (type === 'line') {
    return {
      type: 'line',
      data: {
        labels,
        datasets: [
          {
            label: 'درآمد',
            data: income,
            borderColor: '#3F6960',
            backgroundColor: 'rgba(63,105,96,0.08)',
            fill: true,
            tension: 0.42,
            borderWidth: 2.5,
            pointRadius: 3,
            pointHoverRadius: 5,
            pointBackgroundColor: '#3F6960',
          },
          {
            label: 'سود',
            data: income,
            borderColor: '#7FAE9A',
            backgroundColor: 'rgba(127,174,154,0.06)',
            fill: true,
            tension: 0.42,
            borderWidth: 2,
            pointRadius: 2.5,
            pointHoverRadius: 5,
            pointBackgroundColor: '#7FAE9A',
          },
          {
            label: 'هزینه',
            data: income.map(() => 0),
            borderColor: '#D98C8C',
            backgroundColor: 'rgba(217,140,140,0.04)',
            fill: true,
            tension: 0.42,
            borderWidth: 2,
            pointRadius: 2.5,
            pointHoverRadius: 5,
            pointBackgroundColor: '#D98C8C',
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: { legend: { display: false }, tooltip },
        scales: { x: xScale, y: yScale },
      },
    };
  }

  return {
    type: 'bar',
    data: {
      labels,
      datasets: [
        {
          label: 'درآمد',
          data: income,
          backgroundColor: 'rgba(63,105,96,0.75)',
          hoverBackgroundColor: 'rgba(63,105,96,0.9)',
          borderRadius: 6,
          borderSkipped: false,
          barPercentage: 0.6,
          categoryPercentage: 0.65,
        },
        {
          label: 'هزینه',
          data: income.map(() => 0),
          backgroundColor: 'rgba(217,140,140,0.7)',
          hoverBackgroundColor: 'rgba(217,140,140,0.9)',
          borderRadius: 6,
          borderSkipped: false,
          barPercentage: 0.6,
          categoryPercentage: 0.65,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false }, tooltip },
      scales: { x: xScale, y: yScale },
    },
  };
}

export default function FinanceCharts({ trend, periodLabel = '۷ روز اخیر' }) {
  const trendRef = useRef(null);
  const compareRef = useRef(null);
  const instances = useRef({});

  useEffect(() => {
    if (!trendRef.current || !compareRef.current) return;
    ['trend', 'compare'].forEach(key => {
      instances.current[key]?.destroy();
    });
    instances.current.trend = new Chart(trendRef.current.getContext('2d'), buildConfig(trend, 'line'));
    instances.current.compare = new Chart(compareRef.current.getContext('2d'), buildConfig(trend, 'bar'));
    return () => {
      ['trend', 'compare'].forEach(key => instances.current[key]?.destroy());
    };
  }, [trend]);

  return (
    <div className="charts-grid">
      <div className="card chart-card">
        <div className="card-header">
          <div>
            <h3 className="section-title">روند درآمد، هزینه و سود</h3>
            <p className="section-sub">مقایسه عملکرد مالی در بازه {periodLabel} (داده واقعی)</p>
          </div>
          <div className="chart-legend-custom">
            <span className="legend-item"><i style={{ background: '#3F6960' }} />درآمد</span>
            <span className="legend-item"><i style={{ background: '#D98C8C' }} />هزینه</span>
            <span className="legend-item"><i style={{ background: '#7FAE9A' }} />سود</span>
          </div>
        </div>
        <div className="card-body">
          <div className="chart-wrap chart-wrap-lg">
            <canvas id="financeTrendChart" ref={trendRef} />
          </div>
        </div>
      </div>

      <div className="card chart-card">
        <div className="card-header">
          <div>
            <h3 className="section-title">مقایسه درآمد و هزینه</h3>
            <p className="section-sub">نمای کلی تراز مالی (هزینه‌ها در بک‌اند ثبت نمی‌شوند)</p>
          </div>
        </div>
        <div className="card-body">
          <div className="chart-wrap chart-wrap-lg">
            <canvas id="financeCompareChart" ref={compareRef} />
          </div>
        </div>
      </div>
    </div>
  );
}
