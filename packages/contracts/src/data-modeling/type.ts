type SqlConstantValueType = 'text' | 'number' | 'boolean' | 'date' | 'datetime';
type SqlSelectField = {
  modelId: string;
  fieldId: string;
  alias?: string;
};
type SqlJoinType = 'FULL' | 'INNER' | 'LEFT' | 'RIGHT';
type SqlJoinModel = {
  modelId: string;
  type: SqlJoinType;
  on: SqlConditionGroup;
};
type SqlConstantOperand = {
  type: 'CONSTANT';
  valueType: SqlConstantValueType;
  value: string | number | boolean | Date;
};
type SqlFieldOperand = {
  type: 'FIELD';
  modelId: string;
  fieldId: string;
};
type SqlOperand = SqlConstantOperand | SqlFieldOperand;
type SqlCompareCondition = {
  type: 'EQ' | 'NE' | 'GT' | 'LT' | 'GE' | 'LE';
  field1: SqlOperand;
  field2: SqlOperand;
};
type SqlInCondition = {
  type: 'IN' | 'NI';
  left: SqlOperand;
  right: SqlSelect | SqlConstantOperand[];
};
type SqlNullCondition = {
  type: 'IS_NULL' | 'IS_NOT_NULL';
  operand: SqlOperand;
};
type SqlLikeCondition = {
  type: 'LIKE' | 'NOT_LIKE';
  operand: SqlOperand;
  pattern: string;
};
type SqlCondition =
  | SqlCompareCondition
  | SqlInCondition
  | SqlNullCondition
  | SqlLikeCondition;
type SqlSelect = {
  selectFields: SqlSelectField[];
  mainModelId: string;
  joinModels: SqlJoinModel[];
  condition?: SqlConditionGroup;
  orderBy?: SqlOrderBy[];
  limit?: number;
  offset?: number;
  distinct?: boolean;
};
type SqlConditionGroup = {
  type: 'GROUP';
  mode: 'AND' | 'OR';
  conditions: Array<SqlCondition | SqlConditionGroup>;
};
type SqlOrderBy = {
  field: SqlSelectField;
  direction: 'ASC' | 'DESC';
};
