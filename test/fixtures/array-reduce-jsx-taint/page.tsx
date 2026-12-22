import Client from "./Client";

export default function Page() {
  const value = process.env.PRIVATE_VALUE;
  const method = "reduce";
  const stored = ["public"];
  const reducer = () => <span>{value}</span>;
  const other = { reduce: () => "public" };
  return <>
    <Client
      concise={[1].reduce(() => <span>{value}</span>, "public")}
      withoutInitial={[1, 2].reduce(() => <span>{value}</span>)}
      withoutInitialRight={[1, 2].reduceRight(() => <span>{value}</span>)}
      callbackSpreadInitial={[1].reduce(() => <span>{value}</span>, ...["public"])}
      right={[1].reduceRight(() => <span>{value}</span>, "public")}
      block={[1].reduce(() => { return <span>{value}</span>; }, "public")}
      expression={[1].reduce(function () { return <span>{value}</span>; }, "public")}
      branch={[1].reduce(() => { if (true) return <span>{value}</span>; return "public"; }, "public")}
      bracket={[1]["reduce"](() => <span>{value}</span>, "public")}
      bracketRight={[1]["reduceRight"](() => <span>{value}</span>, "public")}
      parenthesized={(([1])["reduce"])((() => <span>{value}</span>), "public")}
      initial={[].reduce((acc) => acc, <span>{value}</span>)}
      initialRight={[].reduceRight((acc) => acc, <span>{value}</span>)}
      initialLaterSpread={[].reduce((acc) => acc, <span>{value}</span>, ...[])}
      nested={[1].reduce(() => [{ content: <span>{value}</span> }], [])}
      nestedCall={[1].reduce(() => [].toSpliced(0, 0, <span>{value}</span>), [])}
      attribute={[1].reduce(() => <div data-value={value} />, null)}
      multiple={[1].reduce(() => <span>{value}</span>, <b>{value}</b>)}
      scalar={[1].reduce(() => value, "public")}
    />
    <Client {...{ content: [1].reduce(() => <span>{value}</span>, null) }} />
    <Client>{[1].reduceRight(() => <span>{value}</span>, null)}</Client>
    <Client
      clean={[1].reduce(() => <span>safe</span>, null)}
      noArguments={[].reduce()}
      receiverOnly={[<span>{value}</span>].reduce(() => "public", "public")}
      storedFunction={[1].reduce(reducer, "public")}
      returnedFunction={[1].reduce(() => () => <span>{value}</span>, "public")}
      nestedFunction={[1].reduce(() => { function hidden() { return <span>{value}</span>; } return "public"; }, "public")}
      initialFunction={[].reduce((acc) => acc, () => <span>{value}</span>)}
      discarded={[1].reduce(() => (<span>{value}</span>, "public"), "public")}
      asyncCallback={[1].reduce(async () => <span>{value}</span>, "public")}
      generator={[1].reduce(function* () { return <span>{value}</span>; }, "public")}
      leadingSpread={[].reduce(...[() => "public", <span>{value}</span>])}
      spreadInitial={[].reduce(() => "public", ...[<span>{value}</span>])}
      ignoredExtra={[1].reduce(() => "public", "public", <span>{value}</span>)}
      identifier={stored.reduce(() => <span>{value}</span>, "public")}
      custom={other.reduce(() => <span>{value}</span>, "public")}
      dynamic={[1][method](() => <span>{value}</span>, "public")}
      templateMethod={[1][`reduce`](() => <span>{value}</span>, "public")}
      computed={[1]["re" + "duce"](() => <span>{value}</span>, "public")}
      chained={[1].reverse().reduce(() => <span>{value}</span>, "public")}
    />
  </>;
}
