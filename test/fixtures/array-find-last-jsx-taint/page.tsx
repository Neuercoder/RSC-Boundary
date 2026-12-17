import Client from "./Client";

export default function Page() {
  const value = process.env.PRIVATE_VALUE;
  const method = "findLast";
  const other = { findLast: () => "public" };
  const stored = [<span>{value}</span>];
  return <>
    <Client
      find={[<span>{value}</span>].findLast(() => true)}
      conservative={[<span>{value}</span>].findLast(() => false)}
      missingPredicate={[<span>{value}</span>].findLast()}
      bracket={[<span>{value}</span>]["findLast"](() => true)}
      parenthesized={(([<span>{value}</span>])["findLast"])(() => true)}
      later={[<span>public</span>, <span>{value}</span>].findLast(() => true)}
      nested={[{ slot: [<span>{value}</span>] }].findLast(() => true)}
      spread={[...[<span>{value}</span>]].findLast(() => true)}
      nestedCall={Array.of([<span>{value}</span>].findLast(() => true))}
      attribute={<div title={[<span>{value}</span>].findLast(() => true)} />}
      scalar={[value].findLast(() => true)}
      multiple={[<span>{value}{process.env.PRIVATE_OTHER}{process.env.PRIVATE_THIRD}{process.env.PRIVATE_FOURTH}</span>].findLast(() => true)}
      clean={[<span>public</span>].findLast(() => true)}
      empty={[].findLast(() => true)}
      holes={[, ,].findLast(() => true)}
      callback={[() => <span>{value}</span>].findLast(() => true)}
      functionValue={[function () { return <span>{value}</span>; }].findLast(() => true)}
      discarded={[(<span>{value}</span>, <span>public</span>)].findLast(() => true)}
      predicate={[<span>public</span>].findLast(() => <span>{value}</span>)}
      thisArg={[<span>public</span>].findLast(() => true, <span>{value}</span>)}
      extraArgument={[<span>public</span>].findLast(() => true, null, <span>{value}</span>)}
      dynamic={[<span>{value}</span>][method](() => true)}
      concatenated={[<span>{value}</span>]["fi" + "ndLast"](() => true)}
      other={other.findLast(<span>{value}</span>)}
      identifier={stored.findLast(() => true)}
      chained={[<span>{value}</span>].findLast(() => true).findLast(() => true)}
      findIndex={[<span>{value}</span>].findIndex(() => true)}
      findLastIndex={[<span>{value}</span>].findLastIndex(() => true)}
    />
    <Client {...{ slots: [<span>{value}</span>].findLast(() => true) }} />
    <Client>{[<span>{value}</span>].findLast(() => true)}</Client>
  </>;
}
