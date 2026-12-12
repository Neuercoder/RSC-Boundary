import Client from "./Client";

export default function Page() {
  const value = process.env.PRIVATE_VALUE;
  const method = "reverse";
  const other = { reverse: () => "public", toReversed: () => "public" };
  const stored = [<span>{value}</span>];
  return <>
    <Client
      reverse={[<span>{value}</span>].reverse()}
      copied={[<span>{value}</span>].toReversed()}
      bracket={[<span>{value}</span>]["reverse"]()}
      copiedBracket={[<span>{value}</span>]["toReversed"]()}
      parenthesized={(([<span>{value}</span>])["reverse"])()}
      copiedParenthesized={(([<span>{value}</span>]).toReversed)()}
      later={[<span>public</span>, <span>{value}</span>].reverse()}
      nested={[{ slot: [<span>{value}</span>] }].toReversed()}
      spread={[...Array.of(<span>{value}</span>)].reverse()}
      nestedCall={Array.from([<span>{value}</span>].toReversed())}
      attribute={<div title={[<span>{value}</span>].reverse()} />}
      scalar={[value].toReversed()}
      multiple={[<span>{value}</span>, <span>{process.env.PRIVATE_OTHER}</span>].reverse()}
      clean={[<span>public</span>].reverse()}
      copiedClean={[<span>public</span>].toReversed()}
      empty={[].reverse()}
      copiedEmpty={[].toReversed()}
      callback={[() => <span>{value}</span>].reverse()}
      functionValue={[function () { return <span>{value}</span>; }].toReversed()}
      discarded={[(<span>{value}</span>, <span>public</span>)].reverse()}
      ignoredArgument={[].reverse(<span>{value}</span>)}
      copiedIgnoredArgument={[].toReversed(<span>{value}</span>)}
      dynamic={[<span>{value}</span>][method]()}
      concatenated={[<span>{value}</span>]["to" + "Reversed"]()}
      other={other.reverse(<span>{value}</span>)}
      copiedOther={other.toReversed(<span>{value}</span>)}
      identifier={stored.reverse()}
      chained={[<span>{value}</span>].reverse().toReversed()}
    />
    <Client {...{ slots: [<span>{value}</span>].reverse() }} />
    <Client>{[<span>{value}</span>].toReversed()}</Client>
  </>;
}
