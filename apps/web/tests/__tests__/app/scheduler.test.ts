import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  jest,
} from "@jest/globals";
import type { ScheduledTask } from "node-cron";

jest.mock("node-cron", () => ({
  __esModule: true,
  default: {
    schedule: jest.fn(),
  },
}));

jest.mock("@mlbb/api-client", () => ({
  heroesApi: {
    list: jest.fn(),
  },
  homeApi: {
    getSummary: jest.fn(),
  },
}));

type ApiClientModule = typeof import("@mlbb/api-client");
type Schedule = (
  expression: string,
  callback: () => Promise<void>,
) => ScheduledTask;
const apiClient = jest.requireMock("@mlbb/api-client") as {
  heroesApi: {
    list: jest.MockedFunction<ApiClientModule["heroesApi"]["list"]>;
  };
  homeApi: {
    getSummary: jest.MockedFunction<ApiClientModule["homeApi"]["getSummary"]>;
  };
};

const callbacks: Array<() => Promise<void>> = [];
const stopTask = jest.fn();
let schedule: jest.MockedFunction<Schedule>;
let getScheduler: (typeof import("@/lib/scheduler"))["getScheduler"];

beforeEach(async () => {
  jest.clearAllMocks();
  const cronModule = (await import("node-cron")) as unknown as {
    default: { schedule: Schedule };
  };
  schedule = cronModule.default.schedule as jest.MockedFunction<Schedule>;
  ({ getScheduler } = await import("@/lib/scheduler"));
  callbacks.length = 0;
  schedule.mockImplementation((_expression, callback) => {
    callbacks.push(callback as () => Promise<void>);
    return { stop: stopTask } as unknown as ScheduledTask;
  });
  apiClient.homeApi.getSummary.mockResolvedValue({
    topHeroesByPickRate: [],
    topHeroesByWinRate: [],
    topItems: [],
    latestPosts: [],
    topTierHeroes: [],
    currentMetaHeroes: [],
    latestPatch: null,
    recommendedHero: null,
    recommendedItem: null,
  });
  apiClient.heroesApi.list.mockResolvedValue({
    items: [],
    nextCursor: null,
  });
});

afterEach(() => {
  getScheduler().stop();
});

describe("cache scheduler", () => {
  it("refreshes home and tier data through read services", async () => {
    const scheduler = getScheduler();
    scheduler.start();

    await callbacks[0]?.();
    await callbacks[1]?.();

    expect(schedule).toHaveBeenCalledTimes(2);
    expect(apiClient.homeApi.getSummary).toHaveBeenCalledTimes(1);
    expect(apiClient.heroesApi.list).toHaveBeenCalledWith({
      limit: 200,
      sort: "score_desc",
    });
    expect(stopTask).not.toHaveBeenCalled();

    scheduler.stop();
    expect(stopTask).toHaveBeenCalledTimes(2);
  });
});
