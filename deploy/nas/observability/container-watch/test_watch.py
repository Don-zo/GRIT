import unittest

from watch import Service


def running(count=0, container="green"):
    return {"State": {"Running": True}, "Id": container, "RestartCount": count}


class ServiceTests(unittest.TestCase):
    def test_down_requires_continuous_failure(self):
        service = Service()
        service.update({}, 0)
        self.assertFalse(service.update({}, 59)["down"])
        self.assertTrue(service.update({}, 60)["down"])
        self.assertFalse(service.update(running(), 61)["down"])
        self.assertFalse(service.update({}, 62)["down"])

    def test_restart_window_and_replacement(self):
        service = Service()
        service.update(running(4), 0)
        service.update(running(5), 10)
        self.assertTrue(service.update(running(7), 30)["restarts"])
        self.assertFalse(service.update(running(7), 610)["restarts"])
        self.assertFalse(service.update(running(10, "replacement"), 611)["restarts"])

    def test_oom_survives_immediate_restart(self):
        service = Service()
        service.oom_at = 10
        self.assertTrue(service.update(running(), 10)["oom"])
        self.assertFalse(service.update(running(), 70)["oom"])
