import { useEffect, useState } from 'react';
import Highcharts from 'highcharts';
import HighchartsReact from 'highcharts-react-official';
import type { TiltReading } from '../../types/brew';
import { prepareChartData, sortReadingsChronologically } from '../../utils/brewCalculations';
import { getFermentationChartOptions } from '../../utils/chartConfig';
import { fetchFermentationDataForBrew } from '../../utils/googleSheets';

interface Props {
  name: string;
  tiltSheetId?: string;
}

const gravityColor = '#f56600';
const temperatureColor = '#94a9b8';

export default function BatchHistory({ name, tiltSheetId }: Props) {
  const [readings, setReadings] = useState<TiltReading[]>([]);

  useEffect(() => {
    let active = true;
    void fetchFermentationDataForBrew({ name, tilt_sheet_id: tiltSheetId }).then((data) => {
      if (active) setReadings(data);
    });
    return () => {
      active = false;
    };
  }, [name, tiltSheetId]);

  const validReadings = sortReadingsChronologically(
    readings.filter(
      (reading) =>
        Number.isFinite(Date.parse(reading.timestamp)) && (reading.sg > 0 || reading.temp !== 0),
    ),
  );
  if (!validReadings.length) return null;

  const { gravityData, tempData } = prepareChartData(validReadings);
  const gravity = gravityData.filter(([, value]) => Number.isFinite(value) && value > 0);
  const temperature = tempData.filter(([, value]) => Number.isFinite(value) && value !== 0);
  if (!gravity.length && !temperature.length) return null;

  const options = getFermentationChartOptions(gravity, temperature, 320);
  options.chart = {
    ...options.chart,
    backgroundColor: '#211e29',
    style: { fontFamily: "DM Mono, monospace" },
  };
  options.xAxis = {
    ...options.xAxis,
    lineColor: '#82796d',
    tickColor: '#82796d',
  };
  options.yAxis = (options.yAxis as Highcharts.YAxisOptions[]).map((axis, index) => {
    const color = index === 0 ? gravityColor : temperatureColor;
    return {
      ...axis,
      visible: index === 0 ? gravity.length > 0 : temperature.length > 0,
      title: { ...axis.title, style: { color } },
      labels: { ...axis.labels, style: { color } },
      lineColor: color,
    };
  });
  options.series = [
    ...(gravity.length
      ? [
          {
            type: 'line' as const,
            name: 'Gravity (SG)',
            data: gravity,
            color: gravityColor,
            yAxis: 0,
            marker: { enabled: gravity.length === 1 },
          },
        ]
      : []),
    ...(temperature.length
      ? [
          {
            type: 'line' as const,
            name: 'Temperature (°F)',
            data: temperature,
            color: temperatureColor,
            yAxis: 1,
            dashStyle: 'ShortDash' as const,
            marker: { enabled: temperature.length === 1 },
          },
        ]
      : []),
  ];

  return (
    <section className="batch-history" aria-labelledby="batch-history-heading">
      <div className="batch-history-heading">
        <h2 id="batch-history-heading">Fermentation history</h2>
        <p>
          {validReadings.length.toLocaleString()} {validReadings.length === 1 ? 'reading' : 'readings'}
        </p>
      </div>
      <div className="batch-history-chart">
        <HighchartsReact highcharts={Highcharts} options={options} />
      </div>
    </section>
  );
}
