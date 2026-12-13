import Client from "./Client";

export default function Page() {
  const value = process.env.PRIVATE_VALUE;
  const method = "sort";
  const other = { sort: () => "public", toSorted: () => "public" };
  const stored = [<span>{value}</span>];
  return <>
    <Client
      sort={[<span>{value}</span>].sort()}
      copied={[<span>{value}</span>].toSorted()}
      bracket={[<span>{value}</span>]["sort"]()}
      copiedBracket={[<span>{value}</span>]["toSorted"]()}
      parenthesized={(([<span>{value}</span>])["sort"])()}
      copiedParenthesized={(([<span>{value}</span>]).toSorted)()}
      later={[<span>public</span>, <span>{value}</span>].sort()}
      nested={[{ slot: [<span>{value}</span>] }].toSorted()}
      spread={[...Array.of(<span>{value}</span>)].sort()}
      nestedCall={Array.from([<span>{value}</span>].toSorted())}
      attribute={<div title={[<span>{value}</span>].sort()} />}
      scalar={[value].toSorted()}
      multiple={[<span>{value}</span>, <span>{process.env.PRIVATE_OTHER}</span>].sort()}
      comparator={[<span>{value}</span>].sort(() => 0)}
      copiedComparator={[<span>{value}</span>].toSorted(function () { return 0; })}
      comparatorOnly={[<span>public</span>].sort(() => <span>{value}</span>)}
      copiedComparatorOnly={[<span>public</span>].toSorted(function () { return <span>{value}</span>; })}
      clean={[<span>public</span>].sort()}
      copiedClean={[<span>public</span>].toSorted()}
      empty={[].sort()}
      copiedEmpty={[].toSorted()}
      callback={[() => <span>{value}</span>].sort()}
      functionValue={[function () { return <span>{value}</span>; }].toSorted()}
      discarded={[(<span>{value}</span>, <span>public</span>)].sort()}
      ignoredArgument={[].sort(<span>{value}</span>)}
      copiedIgnoredArgument={[].toSorted(<span>{value}</span>)}
      extraArgument={[<span>public</span>].sort(() => 0, <span>{value}</span>)}
      copiedExtraArgument={[<span>public</span>].toSorted(() => 0, <span>{value}</span>)}
      dynamic={[<span>{value}</span>][method]()}
      concatenated={[<span>{value}</span>]["to" + "Sorted"]()}
      other={other.sort(<span>{value}</span>)}
      copiedOther={other.toSorted(<span>{value}</span>)}
      identifier={stored.sort()}
      chained={[<span>{value}</span>].sort().toSorted()}
    />
    <Client {...{ slots: [<span>{value}</span>].sort() }} />
    <Client>{[<span>{value}</span>].toSorted()}</Client>
  </>;
}
