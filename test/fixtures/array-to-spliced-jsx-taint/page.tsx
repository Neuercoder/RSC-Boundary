import Client from "./Client";

export default function Page() {
  const value = process.env.PRIVATE_VALUE;
  const method = "toSpliced";
  const stored = [<span>{value}</span>];
  const other = { toSpliced: () => "public" };
  return <>
    <Client
      receiver={[<span>{value}</span>].toSpliced(0, 0)}
      inserted={["public"].toSpliced(0, 0, <span>{value}</span>)}
      laterInserted={[].toSpliced(0, 0, "public", <span>{value}</span>)}
      insertedSpread={[].toSpliced(0, 0, ...[<span>{value}</span>])}
      bracket={[<span>{value}</span>]["toSpliced"](0, 0)}
      parenthesized={(([])["toSpliced"])(0, 0, <span>{value}</span>)}
      nested={[[{ content: <span>{value}</span> }]].toSpliced(0, 0)}
      spread={[...[<span>{value}</span>]].toSpliced(0, 0)}
      nestedCall={[].toSpliced(0, 0, ["public"].fill(<span>{value}</span>))}
      attribute={[].toSpliced(0, 0, <div data-value={value} />)}
      conservative={[<span>{value}</span>].toSpliced(0, 1)}
      negativeRange={[<span>{value}</span>].toSpliced(-1, 1)}
      holes={[, <span>{value}</span>].toSpliced(0, 0)}
      noArguments={[<span>{value}</span>].toSpliced()}
      spreadArguments={[<span>{value}</span>].toSpliced(...[0, 0])}
      multiple={[<span>{value}</span>].toSpliced(0, 0, <b>{value}</b>)}
      scalar={[value].toSpliced(0, 0)}
    />
    <Client {...{ content: [].toSpliced(0, 0, <span>{value}</span>) }} />
    <Client>{[<span>{value}</span>].toSpliced(0, 0)}</Client>
    <Client
      clean={["public", <span>safe</span>].toSpliced(0, 0, <b>safe</b>)}
      empty={[].toSpliced()}
      sparse={[, ,].toSpliced(0, 0)}
      storedFunction={[() => <span>{value}</span>].toSpliced(0, 0)}
      insertedFunction={[].toSpliced(0, 0, () => <span>{value}</span>)}
      discarded={[].toSpliced(0, 0, (<span>{value}</span>, "public"))}
      startOnly={["public"].toSpliced(<span>{value}</span>, 0)}
      deleteCountOnly={["public"].toSpliced(0, <span>{value}</span>)}
      leadingSpread={[].toSpliced(...[0, 0, <span>{value}</span>])}
      uncertainSlot={[].toSpliced(0, ...[0], <span>{value}</span>)}
      identifier={stored.toSpliced(0, 0)}
      custom={other.toSpliced(0, 0, <span>{value}</span>)}
      dynamic={[<span>{value}</span>][method](0, 0)}
      computed={[<span>{value}</span>]["to" + "Spliced"](0, 0)}
      chained={[<span>{value}</span>].toSpliced(0, 0).toSpliced(0, 0)}
    />
  </>;
}
