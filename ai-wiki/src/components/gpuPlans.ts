import { quota, overlap, batching } from './gpuSchedulingPlans';
import { quantize, queue, spares } from './gpuPlanningPlans';
import { current, subnet, impact } from './gpuFacilityPlans';
import { depreciation, loading, training } from './gpuRunPlans';
import { vectors, credit, rolling } from './gpuServicePlans';
import { corpus, egress, endurance, workflow } from './gpuWorkflowPlans';
import { heatSplit, graphCost, chunks, podBudget } from './gpuOperationsPlans';
import { decompress, samplerTail, flushInterval, tokenEnergy } from './gpuInputOutputPlans';
import { expertCapacity, asyncSave, scoreMemory, pollInterval } from './gpuWorkloadPlans';
import { compilePayback, visionTokens, frameRate, sampleStorage } from './gpuPipelinePlans';
import { stftFrames, pairTokens, attachLimit, retryClock } from './gpuBatchPlans';
import { windowPairs, concatGrowth, layerShare, pssShare } from './gpuFootprintPlans';
import { latentGrid, workerTail, localTraffic, rotateWindow } from './gpuFlowPlans';
import { floatGap, warmupCount, fractionalGpu, rangeMerge } from './gpuPrecisionPlans';
import { shardScore, gatherBuffer, osdHeadroom, rackProfile } from './gpuMeasurePlans';
import { poolVectors, pairBudget, captureCycle, diagCoverage } from './gpuProfilePlans';
import { convGrid, csrBytes, wallSteps, cpuTicks } from './gpuMatrixPlans';
import { neighborFanout, jacobianSize, drainLag, replicaRatio } from './gpuGraphPlans';
import { windowCount, productOrder, domainSkew, fdBudget } from './gpuForecastPlans';
import { boxOverlap, expandHidden, sessionSlots, sloFraction } from './gpuVisionOpsPlans';
import { parallelRollout, adapterRank, countUnits, bypassMix } from './gpuSimPlans';
import { pixelOverlap, packedSteps, ioBinding, sectorRate } from './gpuSequencePlans';
import { cutmixArea, classWeight, taskWaves, pendingClock } from './gpuLearningPlans';
import { discountedGain, sharedLayer, prefetchBuffer, podFit } from './gpuRankingPlans';
import { distanceBlock, oneSided, reuseRate, deadlineLeft } from './gpuClusterPlans';
import { calibrationGap, teacherStorage, surgeWindow, survivalStep } from './gpuConfidencePlans';
import { ctcMinimum, stepDecay, joinProduct, restartDelay } from './gpuAlignmentPlans';
import { projectionBytes, reduceOrigin, chunkTouch, updatePartition } from './gpuProjectionPlans';
import { giniSplit, orderedTriples, wideGrid, daemonRequests } from './gpuFeaturePlans';
import { aucPairs, sampleGradient, elasticBatch, interfaceRate } from './gpuCurvePlans';
import { exactSpan, xavierRange, blockHalo, jobHistory } from './gpuTagPlans';
import { gridFits, emaRetain, cropOutput, targetTime } from './gpuFoldPlans';
import { smoothIdf, reduceAxis, stringOffsets, freeAvailable } from './gpuWordPlans';
import { distanceVote, fourPixels, rowGroup, syscallSize } from './gpuNeighborPlans';
import { linearScore, requestedBytes, dtypeWidth, arrayThrottle } from './gpuLogitPlans';
import { classMass, offsetWarp, queueBound, quotaFit } from './gpuSamplePlans';
import { boostRate, rotateTable, packedFloat, childOverlap } from './gpuBoostPlans';
import { evidenceState, alphaMix, replicaAxis, numaCounts } from './gpuStatePathPlans';
import { rateLength, lossScale, matchCoords, lowerPods } from './gpuResamplePlans';
import { assignTotal, repeatPrune, messagePrefix, taskSlice } from './gpuMatchingPlans';
import { residualRank, replayLayers, indexBytes, unitInterval } from './gpuBandPlans';
import { meanDraw, pipeFill, windowCopies, powerArea } from './gpuBenchTimePlans';

// The same functions generate the static example and the interactive results.
type Field = {
  name: string;
  label: string;
  min: number;
  max: number;
  step: number;
  initial: number;
};

type Bar = {
  label: string;
  value: string;
  amount: number;
  target?: number;
  highlight?: boolean;
};

type Result = {
  title: string;
  missed: boolean;
  values: [string, string];
  bars: Bar[];
  detail: string;
};

export type Plan = {
  id: string;
  title: string;
  fields: Field[];
  hint: string;
  choices: { label: string; set: Record<string, number | string> }[];
  labels: [string, string];
  note: string;
  calculate: (values: Record<string, number>) => Result;
};

const fmt = new Intl.NumberFormat('ko-KR', { maximumSignificantDigits: 12 }).format;
const tb = (n: number) => fmt(n) + ' TB';
const rate = (n: number) => fmt(n) + ' GB/s';
const hundredths = (n: number) => Math.round(n * 100);

function duration(seconds: number) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor(seconds % 3600 / 60);
  const s = seconds % 60;
  return [h && fmt(h) + '시간', m && m + '분', s && s + '초'].filter(Boolean).join(' ') || '0초';
}

export const capacity: Plan = {
  id: 'protection-capacity',
  title: '저장 데이터 보호 용량 계산기',
  fields: [
    { name: 'data', label: '원본 데이터 (TB)', min: 0.01, max: 1000000, step: 0.01, initial: 120 },
    { name: 'raw', label: '디스크 총용량 (TB)', min: 0.01, max: 10000000, step: 0.01, initial: 200 },
    { name: 'k', label: '데이터 조각 (k)', min: 2, max: 32, step: 1, initial: 6 },
    { name: 'm', label: '패리티 조각 (m)', min: 1, max: 16, step: 1, initial: 2 },
    { name: 'reserve', label: '비워 둘 비율 (%)', min: 0, max: 99, step: 1, initial: 20 },
  ],
  hint: '조각 수를 바꿔 보세요. 원본 크기는 그대로 두고 패리티를 더한 용량과 복사본 세 벌의 용량을 비교합니다.',
  choices: [
    { label: '4 + 2', set: { k: 4, m: 2 } },
    { label: '6 + 2', set: { k: 6, m: 2 } },
    { label: '8 + 2', set: { k: 8, m: 2 } },
  ],
  labels: ['저장에 필요한 용량', '배정 가능한 용량'],
  note: '모든 조각을 같은 크기로 나눌 수 있다고 가정합니다. 작은 파일의 빈 공간과 메타데이터, 장치별 배치 제약은 따로 확인하세요.',
  calculate({ data, raw, k, m, reserve }) {
    // Compare in integer units of 1 / (10,000 × k) TB, including exact fits.
    const scale = 10000 * k;
    const required = hundredths(data) * (k + m) * 100;
    const budget = hundredths(raw) * (100 - reserve) * k;
    const diff = budget - required;
    const space = tb(Math.abs(diff) / scale);
    const used = required / scale;
    const available = budget / scale;
    return {
      title: diff === 0 ? '배정 한도와 정확히 일치' : space + (diff < 0 ? ' 부족' : ' 남음'),
      missed: diff < 0,
      values: [tb(used), tb(available)],
      bars: [
        { label: '원본', value: tb(data), amount: data },
        { label: '이레이저 코딩 ' + k + ' + ' + m, value: tb(used), amount: used, highlight: true },
        { label: '3중 복제', value: tb(data * 3), amount: data * 3 },
      ],
      detail: '패리티에 ' + tb(data * m / k) + '를 씁니다. 운영 여유로 ' + tb(raw * reserve / 100) + '를 남기면 원본은 최대 ' + tb(available * k / (k + m)) + '까지 담을 수 있습니다.',
    };
  },
};

export const transfer: Plan = {
  id: 'transfer-window',
  title: '데이터 전송 시간 계산기',
  fields: [
    { name: 'size', label: '옮길 데이터 (TB)', min: 0.01, max: 1000000, step: 0.01, initial: 100 },
    { name: 'hours', label: '허용 시간 (시간)', min: 0.25, max: 720, step: 0.25, initial: 8 },
    { name: 'line', label: '회선 속도 (Gbit/s)', min: 0.01, max: 100000, step: 0.01, initial: 40 },
    { name: 'efficiency', label: '회선 유효 비율 (%)', min: 1, max: 100, step: 1, initial: 80 },
    { name: 'read', label: '원본 읽기 (GB/s)', min: 0.01, max: 100000, step: 0.01, initial: 6 },
    { name: 'write', label: '목적지 쓰기 (GB/s)', min: 0.01, max: 100000, step: 0.01, initial: 3 },
  ],
  hint: '쓰기 속도를 바꿔 어느 구간이 전송 속도를 제한하는지 확인해 보세요. 1 TB는 1,000 GB이고 1바이트는 8비트입니다.',
  choices: [
    { label: '쓰기 3 GB/s', set: { write: 3 } },
    { label: '쓰기 5 GB/s', set: { write: 5 } },
  ],
  labels: ['전송 시간', '초당 전송량'],
  note: '읽기와 전송, 쓰기가 동시에 진행되며 입력한 속도를 유지한다고 가정합니다. 예상 시간은 초 단위로 올리고 남은 시간은 내립니다. 목록 작성과 검증, 재전송 시간은 별도입니다.',
  calculate({ size, hours, line, efficiency, read, write }) {
    // All rates are in 1/80,000 GB/s so equality and bottleneck ties are exact.
    const speeds = [hundredths(read) * 800, hundredths(line) * efficiency, hundredths(write) * 800];
    const slowest = Math.min(...speeds);
    const labels = ['원본 읽기', '회선 전송', '목적지 쓰기'];
    const bottlenecks = labels.filter((_, i) => speeds[i] === slowest);
    const volume = hundredths(size) * 800000;
    const time = Math.ceil(volume / slowest);
    const limit = hours * 3600;
    const diff = limit * slowest - volume;
    const seconds = Math.floor(diff / slowest);
    return {
      title: diff === 0 ? '허용 시간에 맞춰 완료'
        : diff < 0 ? duration(-seconds) + ' 초과'
        : seconds === 0 ? '1초 미만 여유' : duration(seconds) + ' 여유',
      missed: diff < 0,
      values: [duration(time), rate(slowest / 80000)],
      bars: labels.map((label, i) => ({
        label: label + (speeds[i] === slowest ? ' · 병목' : ''),
        value: rate(speeds[i] / 80000),
        amount: speeds[i],
        highlight: speeds[i] === slowest,
      })),
      detail: (bottlenecks.length === 1 ? '병목 구간은 ' : '속도가 같은 병목 구간은 ') + bottlenecks.join(' · ') + '입니다. 이 속도로 ' + fmt(hours) + '시간 동안 옮길 수 있는 양은 ' + tb(limit * slowest / 80000000) + '입니다.',
    };
  },
};

export const recovery: Plan = {
  id: 'recovery-targets',
  title: '복구 목표 계산기',
  fields: [
    { name: 'rpo', label: '복구 시점 목표 (분)', min: 0, max: 43200, step: 1, initial: 15 },
    { name: 'rto', label: '복구 시간 목표 (분)', min: 0, max: 43200, step: 1, initial: 30 },
    { name: 'age', label: '중단 몇 분 전으로 복원했나요?', min: 0, max: 43200, step: 1, initial: 20 },
    { name: 'delay', label: '중단 몇 분 뒤에 정상화됐나요?', min: 0, max: 43200, step: 1, initial: 25 },
  ],
  hint: '중단 시각을 기준으로 복구 가능한 데이터가 몇 분 전까지인지, 서비스가 몇 분 뒤에 정상화됐는지 입력하세요.',
  choices: [
    { label: '두 목표에 맞추기', set: { age: 'rpo', delay: 'rto' } },
    { label: '두 실측값 0분', set: { age: 0, delay: 0 } },
  ],
  labels: ['복구 시점 · RPO', '복구 시간 · RTO'],
  note: '막대는 실제 시간이고 세로선은 목표입니다. 두 막대는 같은 시간 눈금을 씁니다. 데이터의 시점 차이만으로 실제로 사라진 기록 수를 알 수는 없습니다.',
  calculate({ rpo, rto, age, delay }) {
    const verdict = (n: number) => n === 0 ? '목표와 일치' : fmt(Math.abs(n)) + (n < 0 ? '분 초과' : '분 여유');
    const fail = [age > rpo, delay > rto];
    const title = fail[0] && fail[1] ? '두 목표 모두 초과' : fail[0] ? '복구 시점 목표만 초과' : fail[1] ? '복구 시간 목표만 초과' : '두 목표 모두 달성';
    return {
      title,
      missed: fail.some(Boolean),
      values: [verdict(rpo - age), verdict(rto - delay)],
      bars: [
        { label: '복원한 시점 차이', value: fmt(age) + '분 · 목표 ' + fmt(rpo) + '분', amount: age, target: rpo, highlight: fail[0] },
        { label: '서비스 중단 시간', value: fmt(delay) + '분 · 목표 ' + fmt(rto) + '분', amount: delay, target: rto, highlight: fail[1] },
      ],
      detail: '중단 ' + (age ? fmt(age) + '분 전' : '시점') + '의 데이터까지 복원했습니다. 서비스는 ' + (delay ? '중단 ' + fmt(delay) + '분 뒤' : '즉시') + ' 정상화됐습니다.',
    };
  },
};

export const plans = {
  capacity, transfer, recovery, quota, overlap, batching, quantize, queue, spares,
  current, subnet, impact, depreciation, loading, training, vectors, credit, rolling,
  corpus, egress, endurance, workflow,
  heatSplit, graphCost, chunks, podBudget,
  decompress, samplerTail, flushInterval, tokenEnergy,
  expertCapacity, asyncSave, scoreMemory, pollInterval,
  compilePayback, visionTokens, frameRate, sampleStorage,
  stftFrames, pairTokens, attachLimit, retryClock,
  windowPairs, concatGrowth, layerShare, pssShare,
  latentGrid, workerTail, localTraffic, rotateWindow,
  floatGap, warmupCount, fractionalGpu, rangeMerge,
  shardScore, gatherBuffer, osdHeadroom, rackProfile,
  poolVectors, pairBudget, captureCycle, diagCoverage,
  convGrid, csrBytes, wallSteps, cpuTicks,
  neighborFanout, jacobianSize, drainLag, replicaRatio,
  windowCount, productOrder, domainSkew, fdBudget,
  boxOverlap, expandHidden, sessionSlots, sloFraction,
  parallelRollout, adapterRank, countUnits, bypassMix,
  pixelOverlap, packedSteps, ioBinding, sectorRate,
  cutmixArea, classWeight, taskWaves, pendingClock,
  discountedGain, sharedLayer, prefetchBuffer, podFit,
  distanceBlock, oneSided, reuseRate, deadlineLeft,
  calibrationGap, teacherStorage, surgeWindow, survivalStep,
  ctcMinimum, stepDecay, joinProduct, restartDelay,
  projectionBytes, reduceOrigin, chunkTouch, updatePartition,
  giniSplit, orderedTriples, wideGrid, daemonRequests,
  aucPairs, sampleGradient, elasticBatch, interfaceRate,
  exactSpan, xavierRange, blockHalo, jobHistory,
  gridFits, emaRetain, cropOutput, targetTime,
  smoothIdf, reduceAxis, stringOffsets, freeAvailable,
  distanceVote, fourPixels, rowGroup, syscallSize,
  linearScore, requestedBytes, dtypeWidth, arrayThrottle,
  classMass, offsetWarp, queueBound, quotaFit,
  boostRate, rotateTable, packedFloat, childOverlap,
  evidenceState, alphaMix, replicaAxis, numaCounts,
  rateLength, lossScale, matchCoords, lowerPods,
  assignTotal, repeatPrune, messagePrefix, taskSlice,
  residualRank, replayLayers, indexBytes, unitInterval,
  meanDraw, pipeFill, windowCopies, powerArea,
};

export function drawPlan(plan: Plan, input: Record<string, number>) {
  const result = plan.calculate(input);
  const max = Math.max(0, ...result.bars.map(bar => Math.max(bar.amount, bar.target ?? 0)));
  const pct = (n: number) => (max > 0 ? n / max * 100 : 0) + '%';
  return {
    ...result,
    bars: result.bars.map(bar => ({
      ...bar,
      width: pct(bar.amount),
      marker: bar.target === undefined ? undefined : pct(bar.target),
    })),
  };
}
