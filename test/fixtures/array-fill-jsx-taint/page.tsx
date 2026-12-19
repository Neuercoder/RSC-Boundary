import Client from "./Client";

export default function Page() {
  const value = process.env.PRIVATE_VALUE;
  const method = "fill";
  const stored = [<span>{value}</span>];
  const other = { fill: () => "public" };
  return <>
    <Client
      receiver={[<span>{value}</span>, "public"].fill("public", 1)}
      replacement={["public"].fill(<span>{value}</span>)}
      conservative={[<span>{value}</span>].fill("public")}
      empty={[].fill(<span>{value}</span>)}
      bracket={["public"]["fill"](<span>{value}</span>)}
      parenthesized={((["public"])["fill"])(<span>{value}</span>)}
      nested={["public"].fill({ slot: [<span>{value}</span>] })}
      spread={[...[<span>{value}</span>]].fill("public")}
      nestedCall={Array.of(["public"].fill(<span>{value}</span>))}
      attribute={<div title={["public"].fill(<span>{value}</span>)} />}
      scalar={["public"].fill(value)}
      multiple={["public"].fill(<span>{value}{process.env.PRIVATE_OTHER}{process.env.PRIVATE_THIRD}{process.env.PRIVATE_FOURTH}</span>)}
      negativeRange={["public"].fill(<span>{value}</span>, -1)}
      spreadReceiver={[<span>{value}</span>].fill(...["public"])}
      laterSpread={["public"].fill(<span>{value}</span>, ...[])}
      missingValue={[<span>{value}</span>].fill()}
      emptyRange={["public"].fill(<span>{value}</span>, 1, 1)}
      holes={[, ,].fill(<span>{value}</span>)}
      clean={[<span>public</span>].fill(<span>public</span>)}
      cleanEmpty={[].fill("public")}
      cleanHoles={[, ,].fill("public")}
      callback={[() => <span>{value}</span>].fill("public")}
      functionValue={["public"].fill(function () { return <span>{value}</span>; })}
      arrowValue={["public"].fill(() => <span>{value}</span>)}
      discarded={["public"].fill((<span>{value}</span>, <span>public</span>))}
      start={["public"].fill("public", <span>{value}</span>)}
      end={["public"].fill("public", 0, <span>{value}</span>)}
      extraArgument={["public"].fill("public", 0, 1, <span>{value}</span>)}
      spreadValue={["public"].fill(...[<span>{value}</span>])}
      dynamic={["public"][method](<span>{value}</span>)}
      concatenated={["public"]["fi" + "ll"](<span>{value}</span>)}
      other={other.fill(<span>{value}</span>)}
      identifier={stored.fill(<span>{value}</span>)}
      chained={[<span>{value}</span>].fill("public").fill("public")}
    />
    <Client {...{ slots: ["public"].fill(<span>{value}</span>) }} />
    <Client>{["public"].fill(<span>{value}</span>)}</Client>
  </>;
}
