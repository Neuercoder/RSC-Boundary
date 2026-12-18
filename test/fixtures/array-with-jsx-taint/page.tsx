import Client from "./Client";

export default function Page() {
  const value = process.env.PRIVATE_VALUE;
  const method = "with";
  const stored = [<span>{value}</span>];
  const other = { with: () => "public" };
  return <>
    <Client
      receiver={[<span>{value}</span>, "public"].with(1, "public")}
      replacement={["public"].with(0, <span>{value}</span>)}
      conservative={[<span>{value}</span>].with(0, "public")}
      outOfBounds={["public"].with(99, <span>{value}</span>)}
      bracket={["public"]["with"](0, <span>{value}</span>)}
      parenthesized={((["public"])["with"])(0, <span>{value}</span>)}
      nested={["public"].with(0, { slot: [<span>{value}</span>] })}
      spread={[...[<span>{value}</span>]].with(1, "public")}
      nestedCall={Array.of(["public"].with(0, <span>{value}</span>))}
      attribute={<div title={["public"].with(0, <span>{value}</span>)} />}
      scalar={["public"].with(0, value)}
      multiple={["public"].with(0, <span>{value}{process.env.PRIVATE_OTHER}{process.env.PRIVATE_THIRD}{process.env.PRIVATE_FOURTH}</span>)}
      negativeIndex={["public"].with(-1, <span>{value}</span>)}
      spreadReceiver={[<span>{value}</span>].with(...[0], "public")}
      extraSpread={["public"].with(0, <span>{value}</span>, ...[])}
      missingReplacement={[<span>{value}</span>].with(0)}
      clean={[<span>public</span>].with(0, <span>public</span>)}
      empty={[].with(0, "public")}
      holes={[, ,].with(0, "public")}
      callback={[() => <span>{value}</span>].with(0, "public")}
      functionValue={["public"].with(0, function () { return <span>{value}</span>; })}
      arrowValue={["public"].with(0, () => <span>{value}</span>)}
      discarded={["public"].with(0, (<span>{value}</span>, <span>public</span>))}
      index={["public"].with(<span>{value}</span>, "public")}
      extraArgument={["public"].with(0, "public", <span>{value}</span>)}
      spreadIndex={["public"].with(...[0], <span>{value}</span>)}
      spreadReplacement={["public"].with(0, ...[<span>{value}</span>])}
      dynamic={["public"][method](0, <span>{value}</span>)}
      concatenated={["public"]["wi" + "th"](0, <span>{value}</span>)}
      other={other.with(0, <span>{value}</span>)}
      identifier={stored.with(0, <span>{value}</span>)}
      chained={[<span>{value}</span>].with(0, "public").with(0, "public")}
    />
    <Client {...{ slots: ["public"].with(0, <span>{value}</span>) }} />
    <Client>{["public"].with(0, <span>{value}</span>)}</Client>
  </>;
}
