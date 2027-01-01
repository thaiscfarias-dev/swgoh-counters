import boto3
from boto3.dynamodb.conditions import Key

from app.config import load_settings


_settings = load_settings()

_dynamodb = boto3.resource(
    "dynamodb",
    region_name=_settings.aws_region,
)

_table = _dynamodb.Table(_settings.dynamodb_table)


def _query_all(**kwargs):
    """Execute a DynamoDB Query and collect every page."""
    items = []
    response = _table.query(**kwargs)
    items.extend(response.get("Items", []))

    while "LastEvaluatedKey" in response:
        response = _table.query(
            **kwargs,
            ExclusiveStartKey=response["LastEvaluatedKey"],
        )
        items.extend(response.get("Items", []))

    return items


def get_characters():
    return _query_all(
        KeyConditionExpression=Key("PK").eq("CHARACTER"),
    )


def get_ships():
    return _query_all(
        KeyConditionExpression=Key("PK").eq("SHIP"),
    )


def get_teams():
    return _query_all(
        KeyConditionExpression=Key("PK").eq("TEAM"),
    )


def get_counters(defensive_team_id=None, mode=None):
    key_condition = Key("GSI1PK").eq("COUNTERS")

    if defensive_team_id:
        prefix = f"{defensive_team_id}#"
        if mode:
            prefix += f"{mode}#"
        key_condition &= Key("GSI1SK").begins_with(prefix)

    items = _query_all(
        IndexName="GSI1",
        KeyConditionExpression=key_condition,
    )

    if mode and not defensive_team_id:
        items = [item for item in items if item.get("mode") == mode]

    return items
