"""A course for the test of the extension."""

load("@op//cmd", "cmd")
load("//lib/site.star", "deploy")

def main(ctx):
    for h in ctx.fleet.select("all"):
        cmd.query(h, script = "id")
        deploy(h, "shop")
