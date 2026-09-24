import type {
  StatisticDto,
  StatisticLeaderDto,
} from "../../contracts/statistics.ts";
import type {
  StatisticLeaderRecord,
  StatisticRecord,
} from "@mlbb/db/queries/statistics";
import { toRequiredIsoDateString } from "./date.ts";

export function mapStatistic(record: StatisticRecord): StatisticDto {
  return {
    hero_id: record.hero_id,
    pick_rate: record.pick_rate,
    win_rate: record.win_rate,
    ban_rate: record.ban_rate,
    rank_name: record.rank_name,
    rank_id: record.rank_id,
    timeframe_name: record.timeframe_name,
    timeframe_id: record.timeframe_id,
    created_at: toRequiredIsoDateString(record.created_at),
  };
}

export function mapStatisticLeader(
  record: StatisticLeaderRecord,
): StatisticLeaderDto {
  return {
    hero_id: record.hero_id,
    hero_name: record.hero_name,
    img_src: record.img_src,
    pick_rate: record.pick_rate,
    win_rate: record.win_rate,
  };
}
