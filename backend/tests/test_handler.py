"""Small contract tests for the Lambda HTTP entry point."""

import unittest

from app.handler import lambda_handler


class HandlerTests(unittest.TestCase):
    def event(self, method: str, path: str) -> dict:
        return {
            "rawPath": path,
            "headers": {},
            "requestContext": {"http": {"method": method}},
        }

    def test_health(self) -> None:
        response = lambda_handler(self.event("GET", "/api/health"), None)
        self.assertEqual(response["statusCode"], 200)
        self.assertIn('"status": "ok"', response["body"])

    def test_public_data_route_is_not_misrepresented_as_ready(self) -> None:
        response = lambda_handler(self.event("GET", "/api/catalog"), None)
        self.assertEqual(response["statusCode"], 501)

    def test_unknown_route(self) -> None:
        response = lambda_handler(self.event("GET", "/api/unknown"), None)
        self.assertEqual(response["statusCode"], 404)


if __name__ == "__main__":
    unittest.main()
