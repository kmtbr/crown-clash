import { GlobalCommand } from '../constants';

export const COMMAND_NAMES: Record<GlobalCommand, string> = {
  [GlobalCommand.FreeAction]: '自由行動',
  [GlobalCommand.AllAttack]: '全軍突撃',
  [GlobalCommand.Defend]: '拠点防衛',
  [GlobalCommand.Rally]: '集結',
  [GlobalCommand.Sabotage]: '破壊工作',
};
