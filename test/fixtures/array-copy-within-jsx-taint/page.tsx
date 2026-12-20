import Client from "./Client";

export default function Page() {
  const value = process.env.PRIVATE_VALUE;
  const method = "copyWithin";
  const stored = [<span>{value}</span>];
  const other = { copyWithin: () => "public" };
  return <>
    <Client
      receiver={[<span>{value}</span>, "public"].copyWithin(1, 0)}
      bracket={[<span>{value}</span>]["copyWithin"](0, 0)}
      parenthesized={(([<span>{value}</span>])["copyWithin"])(0, 0)}
      nested={[[{ content: <span>{value}</span> }]].copyWithin(0, 0)}
      spread={[...[<span>{value}</span>]].copyWithin(0, 0)}
      nestedCall={[["public"].fill(<span>{value}</span>)].copyWithin(0, 0)}
      attribute={[<div data-value={value} />].copyWithin(0, 0)}
      conservative={[<span>{value}</span>, "public"].copyWithin(0, 1)}
      emptyRange={[<span>{value}</span>].copyWithin(0, 0, 0)}
      negativeRange={[<span>{value}</span>].copyWithin(-1, -1)}
      holes={[, <span>{value}</span>].copyWithin(0, 1)}
      noArguments={[<span>{value}</span>].copyWithin()}
      spreadArguments={[<span>{value}</span>].copyWithin(...[0, 0])}
      multiple={[<span>{value}</span>, <b>{value}</b>].copyWithin(0, 0)}
      scalar={[value].copyWithin(0, 0)}
    />
    <Client {...{ content: [<span>{value}</span>].copyWithin(0, 0) }} />
    <Client>{[<span>{value}</span>].copyWithin(0, 0)}</Client>
    <Client
      clean={["public", <span>safe</span>].copyWithin(0, 1)}
      empty={[].copyWithin(0, 0)}
      sparse={[, ,].copyWithin(0, 0)}
      storedFunction={[() => <span>{value}</span>].copyWithin(0, 0)}
      nestedFunction={[[() => <span>{value}</span>]].copyWithin(0, 0)}
      discarded={[(<span>{value}</span>, "public")].copyWithin(0, 0)}
      targetOnly={["public"].copyWithin(<span>{value}</span>, 0)}
      startOnly={["public"].copyWithin(0, <span>{value}</span>)}
      endOnly={["public"].copyWithin(0, 0, <span>{value}</span>)}
      extraOnly={["public"].copyWithin(0, 0, 1, <span>{value}</span>)}
      spreadOnly={["public"].copyWithin(...[<span>{value}</span>])}
      identifier={stored.copyWithin(0, 0)}
      custom={other.copyWithin(<span>{value}</span>)}
      dynamic={[<span>{value}</span>][method](0, 0)}
      computed={[<span>{value}</span>]["copy" + "Within"](0, 0)}
      chained={[<span>{value}</span>].copyWithin(0, 0).copyWithin(0, 0)}
    />
  </>;
}
