import Highcharts from 'highcharts';
import HighchartsReact from 'highcharts-react-official';
import type { TiltReading } from '../types/brew';
import {
  filterReadingsByDays,
  prepareChartData,
  sortReadingsChronologically,
} from '../utils/brewCalculations';
import { getFermentationChartOptions } from '../utils/chartConfig';

interface Props {
  readings: TiltReading[];
  brewName: string;
  loading?: boolean;
}

export default function LiveGraph({ readings, brewName, loading = false }: Props) {
  const filtered = sortReadingsChronologically(filterReadingsByDays(readings, 14));
  const { gravityData, tempData } = prepareChartData(filtered);
  const options = getFermentationChartOptions(gravityData, tempData, 300);
  const colors = ['#f56600', '#94a9b8'];

  options.chart = {
    ...options.chart,
    backgroundColor: 'transparent',
    style: { fontFamily: "DM Mono, monospace" },
  };
  options.legend = { enabled: false };
  options.xAxis = { ...options.xAxis, lineColor: '#554e5c', tickColor: '#554e5c' };
  options.yAxis = (options.yAxis as Highcharts.YAxisOptions[]).map((axis, index) => ({
    ...axis,
    title: { text: undefined },
    labels: { ...axis.labels, style: { color: colors[index] } },
    gridLineColor: '#3a302b',
    gridLineWidth: index === 0 ? 1 : 0,
    lineColor: '#554e5c',
  }));
  options.series = [
    {
      type: 'line',
      name: 'Gravity',
      data: gravityData,
      color: colors[0],
      yAxis: 0,
      marker: { enabled: filtered.length === 1 },
    },
    {
      type: 'line',
      name: 'Temperature',
      data: tempData,
      color: colors[1],
      yAxis: 1,
      dashStyle: 'ShortDash',
      marker: { enabled: filtered.length === 1 },
    },
  ];

  return (
    <section className="mission-chart" aria-label={`${brewName} fermentation history`}>
      <div className="mission-chart-heading">
        <div>
          <h3>Fermentation history</h3>
          <p>
            Last 14 days
            {filtered.length > 0 &&
              ` · ${filtered.length.toLocaleString()} ${filtered.length === 1 ? 'reading' : 'readings'}`}
          </p>
        </div>
        <div className="mission-chart-key">
          <span>Gravity (SG)</span>
          <span>Temperature (°F)</span>
        </div>
      </div>
      {filtered.length > 0 ? (
        <HighchartsReact highcharts={Highcharts} options={options} />
      ) : (
        <div className="mission-chart-empty">
          <p>{loading ? 'Loading chart…' : 'No readings in the last 14 days.'}</p>
        </div>
      )}
    </section>
  );
}
